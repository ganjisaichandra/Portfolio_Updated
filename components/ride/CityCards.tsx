"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { animate, spring, stagger } from "animejs";
import ContactForm from "../ContactForm";
import { navigate } from "@/lib/navigate";
import { motionOK } from "@/lib/motion";
import { store } from "@/lib/store";
import { STOPS, type Stop } from "@/lib/ride";
import { experience, graphics, profile, projects, skills } from "@/lib/data";

// The detail cards for the city the bike is riding through. When the bike reaches a new city the
// old cards fade away and the new ones deal in one after another (anime.js).

function Go({ href, children, className = "ride-link" }: { href: string; children: React.ReactNode; className?: string }) {
  const router = useRouter();
  const external = !href.startsWith("/");
  return (
    <a
      href={href}
      className={className}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : { onClick: (e: React.MouseEvent) => { e.preventDefault(); navigate(router, href); } })}
    >
      {children}
    </a>
  );
}

function Job({ index }: { index: number }) {
  const job = experience[index];
  return (
    <>
      <article className="ride-card">
        <p className="ride-kicker">{job.date}{job.current && <span className="tag-live">● Current</span>}</p>
        <h3>{job.role}</h3>
        <p className="ride-muted">@ {job.company}</p>
      </article>
      {job.image && (
        <article className="ride-card ride-photo">
          <Image src={job.image.src} alt={job.image.alt} width={520} height={340} sizes="(max-width: 760px) 80vw, 360px" />
          <p className="ride-muted">{job.image.caption}</p>
        </article>
      )}
      {job.points.map((p) => (
        <article className="ride-card ride-point" key={p}><p>{p}</p></article>
      ))}
    </>
  );
}

function Cards({ stop, onView }: { stop: Stop; onView: (i: number) => void }) {
  switch (stop.id) {
    case "start":
      return (
        <>
          <article className="ride-card ride-hero">
            <p className="ride-kicker">{profile.role}</p>
            <h3>Hi, I&apos;m {profile.short}.</h3>
            <p>I design products that feel effortless: product experiences, design systems and AI-driven motion, from first sketch to shipped pixels.</p>
          </article>
          <article className="ride-card ride-tip">
            <ul className="ride-howto">
              <li><kbd>Scroll</kbd><span>Ride down the road. Every town is a chapter.</span></li>
              <li><kbd>← →</kbd><span>Jump to the previous or next town, or tap a stop on the route below.</span></li>
              <li><kbd>Tap</kbd><span>the motorbike to honk and pop a wheelie. Turn the sound on for the engine.</span></li>
            </ul>
          </article>
        </>
      );
    case "about":
      return (
        <>
          <article className="ride-card">
            <h3>A mechanical engineer turned designer</h3>
            <p>I care about clarity, consistency and the small interactions that make products feel alive. I graduated from NIT Andhra Pradesh and now craft AI-driven creatives and motion at Hawky.ai.</p>
          </article>
          <article className="ride-card ride-stats">
            <div><b>3</b><span>Platforms designed for</span></div>
            <div><b>5+</b><span>Fintech modules shipped</span></div>
            <div><b>30+</b><span>Tools &amp; skills</span></div>
          </article>
          <article className="ride-card">
            <p>I work closely with PMs, marketers and developers, and I write code too (React, Next.js, Three.js), so designs ship the way they were imagined.</p>
          </article>
        </>
      );
    case "hawky":
      return <Job index={0} />;
    case "zanskar":
      return <Job index={1} />;
    case "nitap":
      return <Job index={2} />;
    case "work":
      return (
        <>
          {projects.map((p, i) => (
            <Go key={p.title} href={p.href} className="ride-card ride-project">
              <span className="ride-num" style={{ color: p.color === "#1B1736" ? "#B7B0F0" : p.color }}>0{i + 1}</span>
              <span className="ride-kicker">{p.kicker}</span>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
              <span className="ride-more">{p.href.startsWith("/") ? "Read the case study →" : "View ↗"}</span>
            </Go>
          ))}
        </>
      );
    case "skills":
      return (
        <>
          {Object.entries(skills).map(([group, items]) => (
            <article className="ride-card" key={group}>
              <h3>{group}</h3>
              <ul className="ride-chips">{items.map((s) => <li key={s}>{s}</li>)}</ul>
            </article>
          ))}
        </>
      );
    case "graphics":
      return (
        <>
          <article className="ride-card">
            <p>Ads, campaigns, posters and branding, including work for Mivi. Tap any one to see it full size.</p>
          </article>
          <div className="ride-gallery">
            {graphics.map((g, i) => (
              <button key={g.src} type="button" className="ride-card ride-shot" onClick={() => onView(i)} aria-label={`View ${g.title} full size`}>
                <Image src={g.src} alt="" width={300} height={300} sizes="(max-width: 760px) 44vw, 200px" />
                <span>{g.title}</span>
                <small>{g.kind}</small>
              </button>
            ))}
          </div>
        </>
      );
    case "contact":
      return (
        <>
          <article className="ride-card ride-hero">
            <p className="ride-kicker">You made it 🏁</p>
            <h3>Have a project in mind? Let&apos;s talk.</h3>
            <p><a className="ride-email" href={`mailto:${profile.email}`}>{profile.email}</a></p>
            <p className="ride-socials">
              <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              <a href={profile.links.behance} target="_blank" rel="noopener noreferrer">Behance ↗</a>
              <a href={profile.links.figma} target="_blank" rel="noopener noreferrer">Figma ↗</a>
              <a href="/resume.pdf" download>Résumé ↓</a>
            </p>
          </article>
          <ContactForm />
        </>
      );
  }
}

export default function CityCards({ index, onGo }: { index: number; onGo: (i: number) => void }) {
  // keep showing the last city while the panel fades out between towns
  const [shown, setShown] = useState(Math.max(0, index));
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const visible = index >= 0;
  const [open, setOpen] = useState(false); // phones: the sheet can be pulled up to read more
  const [view, setView] = useState<number | null>(null); // a graphic shown full size
  const closeView = useCallback(() => setView(null), []);
  const stepView = useCallback((d: number) => setView((v) => (v === null ? v : (v + d + graphics.length) % graphics.length)), []);
  useEffect(() => {
    if (view === null) return;
    store.lenis?.stop();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeView();
      if (e.key === "ArrowRight") { e.stopImmediatePropagation(); stepView(1); }
      if (e.key === "ArrowLeft") { e.stopImmediatePropagation(); stepView(-1); }
    };
    window.addEventListener("keydown", onKey, true); // before the ride's own ← → keys
    return () => {
      window.removeEventListener("keydown", onKey, true);
      store.lenis?.start();
      document.body.style.overflow = "";
    };
  }, [view, closeView, stepView]);

  useEffect(() => {
    if (index >= 0) setShown(index);
  }, [index]);

  // each new city starts at the top of its cards
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    setOpen(false);
  }, [shown]);

  // deal the new city's cards in
  useEffect(() => {
    const el = panel.current;
    if (!el || !motionOK()) return;
    const cards = el.querySelectorAll<HTMLElement>(".ride-head > *, .ride-cards > *");
    const a = animate(cards, {
      opacity: [0, 1],
      y: [18, 0],
      ease: spring({ bounce: 0.15, duration: 600 }),
      delay: stagger(55),
    });
    return () => { a.revert(); };
  }, [shown]);

  const stop = STOPS[shown];
  const last = STOPS.length - 1;
  return (
    <aside
      ref={panel}
      className={`ride-panel ${visible ? "" : "is-away"} ${open ? "is-open" : ""} ride-${stop.id}`}
      aria-label={`${stop.city}: ${stop.sub}`}
      style={{ ["--city" as string]: stop.color }}
    >
      <button type="button" className="ride-grip" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Show less" : "Show more"}>
        <span aria-hidden="true" />
      </button>
      <header className="ride-head">
        <span className="ride-badge" aria-hidden="true">{String(shown).padStart(2, "0")}</span>
        <div className="ride-title">
          <p className="ride-step">Stop {shown + 1} of {STOPS.length}</p>
          <h2 aria-live="polite">{stop.city}</h2>
          <p className="ride-sub">{stop.sub}</p>
        </div>
        <div className="ride-nav">
          <button type="button" onClick={() => onGo(shown - 1)} disabled={shown === 0} aria-label={shown > 0 ? `Back to ${STOPS[shown - 1].city}` : "Back"}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" onClick={() => onGo(shown + 1)} disabled={shown === last} aria-label={shown < last ? `Ride on to ${STOPS[shown + 1].city}` : "Next"}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </div>
      </header>
      <div className="ride-cards" ref={body}>
        <Cards stop={stop} onView={setView} />
        {shown < last && (
          <button type="button" className="ride-onward" onClick={() => onGo(shown + 1)}>
            <span><small>Next stop</small>{STOPS[shown + 1].city}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        )}
      </div>
      {view !== null && createPortal(
        <div className="gfx-lightbox" role="dialog" aria-modal="true" aria-label={graphics[view].title} onClick={closeView}>
          <figure onClick={(e) => e.stopPropagation()}>
            <div className="gfx-lightbox-img" style={{ aspectRatio: `${graphics[view].w} / ${graphics[view].h}`, width: `min(88vw, calc(74vh * ${graphics[view].w / graphics[view].h}))` }}>
              <Image src={graphics[view].src} alt={graphics[view].alt} width={graphics[view].w} height={graphics[view].h} sizes="(max-width: 900px) 92vw, 80vw" priority />
            </div>
            <figcaption>
              <span>{String(view + 1).padStart(2, "0")} / {String(graphics.length).padStart(2, "0")}</span>
              <strong>{graphics[view].title}</strong>
              <em>{graphics[view].kind}</em>
            </figcaption>
          </figure>
          <button className="gfx-nav prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); stepView(-1); }}>←</button>
          <button className="gfx-nav next" aria-label="Next" onClick={(e) => { e.stopPropagation(); stepView(1); }}>→</button>
          <button className="gfx-close" aria-label="Close" onClick={closeView}>✕</button>
        </div>,
        document.body
      )}
    </aside>
  );
}
