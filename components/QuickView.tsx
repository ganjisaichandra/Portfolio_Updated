"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ContactForm from "./ContactForm";
import GfxViewer from "./GfxViewer";
import { goToStop, navigate } from "@/lib/navigate";
import { store } from "@/lib/store";
import { experience, graphics, profile, projects, skills } from "@/lib/data";

/*
  The portfolio on one page, for a reviewer who is short on time: who I am, the work, experience,
  skills, graphics and a way to get in touch. The ride is one click away at the top.
*/

const COVER: Record<string, string> = {
  "/work/cardlink": "/images/cardlink/home.png",
  "/work/fintech": "/images/fintech/mutual-funds.jpg",
};
const SECTIONS = [["work", "Work"], ["experience", "Experience"], ["skills", "Skills"], ["graphics", "Graphics"], ["contact", "Contact"]] as const;

export default function QuickView() {
  const router = useRouter();
  const [view, setView] = useState<number | null>(null);
  const jump = (id: string) => {
    const el = document.getElementById(`q-${id}`);
    if (!el) return;
    if (store.lenis) store.lenis.scrollTo(el, { offset: -90, duration: 1.2 });
    else el.scrollIntoView({ behavior: "smooth" });
  };
  const [current, ...past] = experience;

  return (
    <div className="quick">
      {/* ---------- intro ---------- */}
      <header className="q-hero">
        <div className="q-hero-top">
          <span className="q-avatar"><Image src="/images/avatar.jpg" alt="" width={136} height={136} priority /></span>
          <button type="button" className="q-ride" onClick={() => goToStop(router, "start")}>
            Take the ride instead <span aria-hidden="true">→</span>
          </button>
        </div>
        <p className="q-kicker">{profile.role}</p>
        <h1 className="q-title">Hi, I&apos;m {profile.short}. I design products that feel <em>effortless.</em></h1>
        <p className="q-lead">
          Product experiences, design systems and AI-driven motion, from first sketch to shipped pixels. I write code too
          (React, Next.js, Three.js), so designs ship the way they were imagined.
        </p>
        <dl className="q-facts">
          <div><dt>Now</dt><dd>{current.role}, {current.company}</dd></div>
          <div><dt>Before</dt><dd>{past[0].role}, {past[0].company}</dd></div>
          <div><dt>Education</dt><dd>{past[1].role}, {past[1].company}</dd></div>
        </dl>
        <div className="q-actions">
          <a className="q-btn is-main" href={`mailto:${profile.email}`}>Email me</a>
          <a className="q-btn" href="/resume.pdf" download>Download résumé ↓</a>
          <a className="q-btn" href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a className="q-btn" href={profile.links.behance} target="_blank" rel="noopener noreferrer">Behance ↗</a>
        </div>
        <nav className="q-jump" aria-label="On this page">
          {SECTIONS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => jump(id)}>{label}</button>
          ))}
        </nav>
      </header>

      {/* ---------- work ---------- */}
      <section id="q-work" className="q-section" aria-labelledby="q-work-h">
        <h2 id="q-work-h" className="q-h2"><span>01</span> Selected work</h2>
        <div className="q-work">
          {projects.map((p) => {
            const internal = p.href.startsWith("/");
            const cover = COVER[p.href];
            const accent = p.color === "#1B1736" ? "#3B7DD8" : p.color;
            return (
              <a
                key={p.title}
                href={p.href}
                className={`q-project ${cover ? "has-cover" : ""}`}
                style={{ ["--accent" as string]: accent }}
                {...(internal
                  ? { onClick: (e: React.MouseEvent) => { e.preventDefault(); navigate(router, p.href); } }
                  : { target: "_blank", rel: "noopener noreferrer" })}
              >
                {cover && (
                  <span className="q-cover">
                    <Image src={cover} alt="" width={390} height={844} sizes="(max-width: 760px) 40vw, 220px" />
                  </span>
                )}
                <span className="q-project-body">
                  <small>{p.kicker}</small>
                  <strong>{p.title}</strong>
                  <span>{p.desc}</span>
                  <i>{p.tags.join(" · ")}</i>
                  <b>{internal ? "Read the case study →" : "View project ↗"}</b>
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* ---------- experience ---------- */}
      <section id="q-experience" className="q-section" aria-labelledby="q-exp-h">
        <h2 id="q-exp-h" className="q-h2"><span>02</span> Experience</h2>
        <ol className="q-jobs">
          {experience.map((j) => (
            <li key={j.company}>
              <div className="q-job-when">{j.date}{j.current && <em>Now</em>}</div>
              <div>
                <h3>{j.role}</h3>
                <p className="q-job-at">{j.company}</p>
                <ul>{j.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- skills ---------- */}
      <section id="q-skills" className="q-section" aria-labelledby="q-skills-h">
        <h2 id="q-skills-h" className="q-h2"><span>03</span> Skills</h2>
        <div className="q-skills">
          {Object.entries(skills).map(([group, items]) => (
            <div key={group}>
              <h3>{group}</h3>
              <ul>{items.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- graphics ---------- */}
      <section id="q-graphics" className="q-section" aria-labelledby="q-gfx-h">
        <h2 id="q-gfx-h" className="q-h2"><span>04</span> Graphic design</h2>
        <div className="q-gfx">
          {graphics.map((g, i) => (
            <button key={g.src} type="button" onClick={() => setView(i)} aria-label={`View ${g.title} full size`}>
              <Image src={g.src} alt="" width={320} height={320} sizes="(max-width: 760px) 45vw, 220px" />
              <span>{g.title}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ---------- contact ---------- */}
      <section id="q-contact" className="q-section q-contact" aria-labelledby="q-contact-h">
        <div>
          <h2 id="q-contact-h" className="q-h2"><span>05</span> Let&apos;s talk</h2>
          <p className="q-lead">Have a role or a project in mind? Send a message, or email me directly.</p>
          <a className="q-email" href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
        <ContactForm camera={false} />
      </section>

      <GfxViewer index={view} onChange={setView} />
    </div>
  );
}
