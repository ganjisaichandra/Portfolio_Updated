"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import CityCards from "./CityCards";
import { soundOff, soundOn } from "./sound";
import { ROUTE_END, STOPS, stopAt, stopIndexAt, ride } from "@/lib/ride";
import { profile } from "@/lib/data";
import { store } from "@/lib/store";
import { RIDE_AT, RIDE_GO, navigate } from "@/lib/navigate";
import { useRouter } from "next/navigation";

const RideScene = dynamic(() => import("./RideScene"), { ssr: false });

/*
  The home page: a bike ride through the portfolio.
  The section is many screens tall; its stage sticks to the viewport while you scroll, and the
  scroll position becomes the distance the bike has ridden down the road (components/ride/RideScene).
  Each city on the route has a road sign; while the bike rides through it, that city's detail
  cards show beside the road (components/ride/CityCards).
*/
export default function Ride() {
  const section = useRef<HTMLElement>(null);
  const router = useRouter();
  const bar = useRef<HTMLSpanElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const dots = useRef<(HTMLElement | null)[]>([]);
  const next = useRef<HTMLParagraphElement>(null);
  const nextName = useRef<HTMLElement>(null);
  const [stop, setStop] = useState(0);
  const current = useRef(0); // the city whose cards show, or the last one passed between towns
  const [sound, setSound] = useState(false);

  // a callout that points out the quick view: pops in after a moment, leaves once you start riding
  // or after a few seconds, and stays away for good once dismissed
  const [tip, setTip] = useState(false);
  const [tipHover, setTipHover] = useState(false);
  const dismissTip = useCallback(() => {
    setTip(false);
    setTipHover(false); // close now, even with the pointer still over it
    try { localStorage.setItem("quick-tip-seen", "1"); } catch {}
  }, []);
  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem("quick-tip-seen") === "1"; } catch {}
    if (seen) return;
    const show = setTimeout(() => setTip(true), 1200);
    const hide = setTimeout(() => setTip(false), 10500);
    let raf = 0;
    const watch = () => {
      if (ride.distance > 8) { setTip(false); return; }
      raf = requestAnimationFrame(watch);
    };
    raf = requestAnimationFrame(watch);
    return () => { clearTimeout(show); clearTimeout(hide); cancelAnimationFrame(raf); };
  }, []);
  const toggleSound = async () => {
    const on = !sound;
    setSound(on);
    ride.sound = on;
    if (on) await soundOn();
    else await soundOff();
  };

  /** Scroll to the point where city i's cards are fully in view; the bike rides there. */
  const rideTo = useCallback((i: number) => {
    const el = section.current;
    if (!el) return;
    const k = Math.max(0, Math.min(STOPS.length - 1, i));
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    const y = top + (Math.min(ROUTE_END, stopAt(k) + (k ? 6 : 0)) / ROUTE_END) * total;
    const far = Math.abs(k - current.current);
    if (store.lenis) store.lenis.scrollTo(y, { duration: Math.min(3.2, 1.2 + far * 0.35), force: true });
    else window.scrollTo({ top: y, behavior: "smooth" });
  }, []);

  // the navbar rides to a city on this page (RIDE_GO), and hears which city is on screen (RIDE_AT)
  const onStop = useCallback((i: number) => {
    setStop(i);
    if (i >= 0) window.dispatchEvent(new CustomEvent(RIDE_AT, { detail: STOPS[i].id }));
  }, []);
  useEffect(() => {
    const onGo = (e: Event) => {
      const k = STOPS.findIndex((s) => s.id === (e as CustomEvent<string>).detail);
      if (k >= 0) rideTo(k);
    };
    window.addEventListener(RIDE_GO, onGo);
    return () => window.removeEventListener(RIDE_GO, onGo);
  }, [rideTo]);

  // arriving from another page (or an old page URL like /skills): open the ride at that city
  useEffect(() => {
    const id = store.rideTo ?? new URLSearchParams(window.location.search).get("to");
    const k = id ? STOPS.findIndex((s) => s.id === id) : -1;
    if (k < 0) return;
    // after SmoothScroll has put the page at the top (its effect runs after this one). The request
    // is only used up here, so React's dev double-run of effects can't lose it.
    const t = setTimeout(() => {
      store.rideTo = null;
      if (new URLSearchParams(window.location.search).has("to")) history.replaceState(history.state, "", "/");
      const el = section.current;
      if (!el || k === 0) return;
      const at = Math.min(ROUTE_END, stopAt(k) + 6);
      const y = el.getBoundingClientRect().top + window.scrollY + (at / ROUTE_END) * (el.offsetHeight - window.innerHeight);
      window.scrollTo(0, y);
      store.lenis?.scrollTo(y, { immediate: true, force: true });
      ride.target = ride.distance = at; // already there: no long ride through every town
    }, 30);
    return () => clearTimeout(t);
  }, []);

  // ← and → ride to the previous or next city (not while typing in the contact form)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const r = section.current?.getBoundingClientRect();
      if (!r || r.top > 1 || r.bottom < window.innerHeight - 1) return; // only while the ride fills the screen
      e.preventDefault();
      const d = ride.target;
      let k: number;
      if (e.key === "ArrowRight") k = STOPS.findIndex((_, i) => stopAt(i) + (i ? 6 : 0) > d + 1);
      else k = STOPS.map((_, i) => stopAt(i) + (i ? 6 : 0)).findLastIndex((v) => v < d - 1);
      if (k >= 0) rideTo(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rideTo]);

  // the route bar, the "scroll to ride" hint and the "next stop" pill follow the bike
  useEffect(() => {
    let raf = 0;
    let lastNext = -1;
    const tick = () => {
      const d = ride.distance;
      const p = d / ROUTE_END;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (hint.current) hint.current.classList.toggle("is-gone", d > 6);
      const at = stopIndexAt(d);
      if (at >= 0) current.current = at;
      dots.current.forEach((el, i) => {
        el?.classList.toggle("is-passed", d >= stopAt(i) - 0.5);
        el?.classList.toggle("is-current", i === at);
      });
      // between towns, say where the road goes next
      const n = STOPS.findIndex((_, i) => stopAt(i) > d);
      if (n !== lastNext && nextName.current) { lastNext = n; if (n >= 0) nextName.current.textContent = STOPS[n].city; }
      next.current?.classList.toggle("is-on", at < 0 && n >= 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ride.distance = ride.target = ride.speed = 0;
      void soundOff();
    };
  }, []);

  return (
    <section ref={section} className="ride" style={{ height: `${STOPS.length * 150 + 60}vh` }}>
      <h1 className="sr-only">{profile.name}: {profile.role}</h1>
      <div className="ride-stage">
        <RideScene section={section} onStop={onStop} />
        <div className="ride-scrim" aria-hidden="true" />
        <CityCards index={stop} onGo={rideTo} />
        <nav className="ride-route" aria-label="Cities on the route">
          <span className="ride-route-track" aria-hidden="true"><span className="ride-route-fill" ref={bar} /></span>
          {STOPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              ref={(el) => { dots.current[i] = el; }}
              style={{ left: `${(stopAt(i) / ROUTE_END) * 100}%`, ["--city" as string]: s.color }}
              onClick={() => rideTo(i)}
              aria-label={`Ride to ${s.city}`}
              aria-current={i === stop ? "step" : undefined}
            >
              <span className="ride-route-label">{s.city}</span>
            </button>
          ))}
        </nav>
        <p className="ride-next" ref={next} aria-hidden="true">Next stop <b ref={nextName}>{STOPS[1].city}</b></p>
        <p className="ride-hint" ref={hint}>
          Scroll to ride <span aria-hidden="true">↓</span>
          <em>or use the <kbd>←</kbd> <kbd>→</kbd> keys</em>
        </p>
        <div className="ride-quick-wrap" onMouseEnter={() => setTipHover(true)} onMouseLeave={() => setTipHover(false)}>
          <a
            href="/quick"
            className="ride-quick"
            aria-describedby="ride-quick-tip"
            onClick={(e) => { e.preventDefault(); dismissTip(); navigate(router, "/quick"); }}
            onFocus={() => setTipHover(true)}
            onBlur={() => setTipHover(false)}
          >
            <span className="ride-quick-dot" aria-hidden="true" />
            <span className="ride-quick-long">Short on time?</span> <b>Quick view</b>
          </a>
          <div id="ride-quick-tip" role="tooltip" className={`ride-quick-tip ${tip || tipHover ? "is-on" : ""}`}>
            <p><b>Short on time?</b> See my work, experience and contact on one page, in about a minute.</p>
            {tip && (
              <button type="button" className="ride-quick-tip-x" onClick={dismissTip} aria-label="Dismiss tip">✕</button>
            )}
          </div>
        </div>
        <button type="button" className={`ride-sound ${sound ? "is-on" : ""}`} onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "Turn sound off" : "Turn sound on"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" />
            {sound ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
          </svg>
          <span>{sound ? "Sound on" : "Sound off"}</span>
        </button>
      </div>
    </section>
  );
}
