"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import Magnetic from "./Magnetic";
import { usePathname, useRouter } from "next/navigation";
import { store } from "@/lib/store";
import { HREF_FOR, RIDE_AT, STOP_FOR, goToStop, pages } from "@/lib/navigate";
import { profile } from "@/lib/data";

// Home first, then the six sections in site order
const links = [["Home", "/"] as const, ...pages.map((p) => [p.label, p.href] as const)];
// on the home page the active link follows the city on screen; on a case study, Work is active
const isActive = (path: string, href: string, at: string) =>
  path === "/" ? HREF_FOR[at] === href : href !== "/" && (path === href || path.startsWith(href + "/"));

export default function Nav() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);
  const router = useRouter();
  const path = usePathname();
  const [at, setAt] = useState("start");
  useEffect(() => {
    const onAt = (e: Event) => setAt((e as CustomEvent<string>).detail);
    window.addEventListener(RIDE_AT, onAt);
    return () => window.removeEventListener(RIDE_AT, onAt);
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
        // once the page moves, a dark band fades in behind the nav so links never sit on top of content
        header.current?.classList.toggle("is-scrolled", window.scrollY > 12);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Full-screen menu: lock scrolling + stagger the links in
  useEffect(() => {
    if (open) {
      store.lenis?.stop();
      document.body.style.overflow = "hidden";
      gsap.fromTo(
        ".menu-link",
        { yPercent: 110 },
        { yPercent: 0, duration: 0.9, stagger: 0.05, ease: "expo.out", delay: 0.15 }
      );
      gsap.fromTo(".menu-foot", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.45, ease: "power3.out" });
    } else {
      store.lenis?.start();
      document.body.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // close the menu if the screen grows to desktop size
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1025px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setOpen(false);
    // every link is a city on the ride: let the menu start closing, then ride (or go home) there
    setTimeout(() => goToStop(router, STOP_FOR[href] ?? "start"), 50);
  };

  return (
    <>
      <header ref={header} className={`nav ${open ? "open" : ""}`}>
        <div className="nav-pill">
          <a href="/" className="logo" onClick={(e) => go(e, "/")} aria-label="Home">
            <span className="logo-mark">
              <Image src="/images/avatar.jpg" alt="" width={68} height={68} priority />
            </span>
          </a>
          <nav className="nav-links" aria-label="Primary">
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={(e) => go(e, href)} className={isActive(path, href, at) ? "active" : undefined} aria-current={isActive(path, href, at) ? "location" : undefined}>
                {label}
              </a>
            ))}
          </nav>
          <button
            className="menu-btn"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="menu-label">{open ? "Close" : "Menu"}</span>
            <span className="menu-icon" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
          <i ref={bar} className="nav-progress" style={{ transform: "scaleX(0)" }} />
        </div>
        <div className="nav-right">
          <Magnetic>
            {/* one pill with the arrow inside — the same button as the home page's "About me" */}
            <a href="/contact" className="nav-cta pill-btn" onClick={(e) => go(e, "/contact")}>
              <span className="pill-btn-label">Let&apos;s talk</span>
              <i className="pill-btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </i>
            </a>
          </Magnetic>
        </div>
      </header>

      {/* Rendered outside the header so nothing can trap its fixed positioning */}
      <div id="site-menu" ref={menu} className={`menu ${open ? "open" : ""}`} aria-hidden={!open}>
        <nav className="menu-list" aria-label="Menu">
          {links.map(([label, href], i) => (
            <a
              key={href}
              href={href}
              onClick={(e) => go(e, href)}
              tabIndex={open ? 0 : -1}
              className={isActive(path, href, at) ? "active" : undefined}
              aria-current={isActive(path, href, at) ? "location" : undefined}
            >
              <span className="menu-link">
                <sup>{i === 0 ? "—" : `0${i}`}</sup>
                {label}
                {isActive(path, href, at) && <em className="menu-here">You&apos;re here</em>}
              </span>
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <a href={`mailto:${profile.email}`} tabIndex={open ? 0 : -1}>{profile.email}</a>
          <div>
            <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>LinkedIn ↗</a>
            <a href={profile.links.behance} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>Behance ↗</a>
            <a href="/resume.pdf" download tabIndex={open ? 0 : -1}>Résumé ↓</a>
          </div>
        </div>
      </div>
    </>
  );
}
