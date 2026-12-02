"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FigmaStatTile } from "./FigmaStats";
import { navigate } from "@/lib/navigate";
import { experience, figmaCommunity, graphics, profile, projects, skills } from "@/lib/data";

// The home page: the whole site as one screen of tiles. Every tile opens its own page.

function Tile({
  href, area, label, cursor = "Open", children, className = "", download = false, external = false,
}: {
  href: string; area: string; label: string; cursor?: string; children: React.ReactNode; className?: string; download?: boolean; external?: boolean;
}) {
  const router = useRouter();
  const onClick = (e: React.MouseEvent) => {
    if (download || external) return;
    e.preventDefault();
    navigate(router, href);
  };
  // the silver highlight follows the pointer
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  // The card has a rounded notch cut out of its bottom-right corner (a CSS mask), and the arrow button
  // sits in that notch. The mask would hide anything inside the card, so the arrow is a sibling; it
  // ignores the pointer, so hovering or clicking it still lands on the card underneath.
  return (
    <div className={`tile-slot slot-${area}`} style={{ gridArea: area }} data-reveal>
      <a
        href={href}
        onClick={onClick}
        onPointerMove={onMove}
        className={`tile tile-${area} ${className}`}
        aria-label={label}
        data-cursor={cursor}
        {...(download ? { download: true } : {})}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <span className="tile-glow" aria-hidden="true" />
        {/* border beam: a short light that travels around the tile's edge */}
        <span className="tile-beam" aria-hidden="true"><i /></span>
        {children}
      </a>
      <span className="tile-arrow tile-notch-btn" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {download ? <path d="M12 5v14M6 13l6 6 6-6" /> : <path d="M7 17 17 7M9 7h8v8" />}
        </svg>
      </span>
    </div>
  );
}

const allSkills = [...skills.Design, ...skills.Tools, ...skills.Development];

export default function Bento() {
  const current = experience.find((j) => j.current) ?? experience[0];

  return (
    <section className="bento" aria-label="Sai Chandra — portfolio">
      <h1 className="sr-only">{profile.name} — {profile.role}</h1>

      <Tile href="/about" area="intro" label="About Sai Chandra">
        <figure className="intro-portrait" aria-hidden="true">
          <Image src="/images/portrait.png" alt="" fill priority sizes="(max-width: 760px) 60vw, 22vw" />
        </figure>
        <div className="tile-body intro-body">
          <p className="tile-eyebrow">{profile.short} · {profile.role}</p>
          <h2 className="intro-title">Designing products that feel <em>effortless.</em></h2>
          <p className="intro-sub">
            I&apos;m {profile.short} — crafting product experiences, design systems and AI-driven motion, from first sketch to shipped pixels.
          </p>
          <span className="tile-cta">
            <span className="tile-cta-label">About me</span>
            <i className="tile-cta-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </i>
          </span>
        </div>
      </Tile>

      <Tile href="/work" area="work" label="Selected work">
        <div className="tile-body">
          <p className="tile-label">Selected Work</p>
          <ol className="work-list">
            {projects.map((p, i) => (
              <li key={p.title}>
                <b>0{i + 1}</b>
                <span>{p.title}<small>{p.kicker}</small></span>
              </li>
            ))}
          </ol>
        </div>
      </Tile>

      <Tile href="/experience" area="exp" label="Experience">
        <div className="tile-body">
          <p className="tile-label">Experience</p>
          <div className="exp-now">
            <span className="tag-live">● Current</span>
            <strong>{current.role}</strong>
            <em>@ {current.company}</em>
          </div>
          <ul className="exp-line">
            {experience.map((j) => (
              <li key={j.company}><i />{j.company}<small>{j.date}</small></li>
            ))}
          </ul>
        </div>
      </Tile>

      <Tile href="/graphics" area="gfx" label="AI graphic design" cursor="View">
        <div className="gfx-fan" aria-hidden="true">
          {graphics.slice(0, 3).map((g, i) => (
            <span key={g.src} className={`fan fan-${i}`}>
              <Image src={g.src} alt="" fill sizes="(max-width: 760px) 50vw, 18vw" />
            </span>
          ))}
        </div>
        <div className="tile-body tile-bottom">
          <p className="tile-label">AI Graphic Design</p>
          <p className="tile-meta">{String(graphics.length).padStart(2, "0")} visuals</p>
        </div>
      </Tile>


      <Tile href="/skills" area="skills" label="Skills and tools">
        <div className="tile-body">
          <p className="tile-label">Skills &amp; Tools <b className="tile-count">{allSkills.length}+</b></p>
        </div>
        <div className="skill-rows" aria-hidden="true">
          {[0, 1].map((r) => (
            <div key={r} className={`skill-row ${r ? "rev" : ""}`}>
              {[0, 1].map((dup) => (
                <span key={dup}>
                  {allSkills.filter((_, k) => k % 2 === r).map((s) => <i key={s}>{s}</i>)}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Tile>

      <Tile href={figmaCommunity.top.url || figmaCommunity.profile} area="resume" label={`Figma Community: ${figmaCommunity.top.views.toLocaleString("en-US")} views`} cursor="Figma ↗" external className="tile-figma">
        <FigmaStatTile />
      </Tile>

      <Tile href="/contact" area="contact" label="Contact" cursor="Say hi">
        <div className="tile-body">
          <p className="tile-label">Contact</p>
          <p className="contact-word">Let&apos;s talk<em>.</em></p>
          <p className="tile-meta">{profile.email}</p>
        </div>
      </Tile>
    </section>
  );
}
