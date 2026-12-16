"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { experience } from "@/lib/data";
import Photo from "../Photo";
import JobArt from "../JobArt";
import Scribble from "../anime/Scribble";

// Sticky stacking cards: each card pins, then shrinks & dims as the next slides over it.
export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // desktop: each card shrinks and fades a little as the next one slides over it.
      // phones: the cards are taller than the screen, so they're a plain list instead
      const mm = gsap.matchMedia();
      mm.add("(min-width: 901px)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".job");
        cards.forEach((card, i) => {
          if (i === cards.length - 1) return;
          gsap.to(card.querySelector(".job-inner"), {
            scale: 0.94 - (cards.length - i) * 0.015,
            "--shade": 1, // a solid tint (not opacity), so the card behind never shows through
            ease: "none",
            scrollTrigger: { trigger: cards[i + 1], start: "top 62%", end: "top 18%", scrub: true },
          });
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" ref={root} className="section experience">
      <div className="section-label">
        <span>02</span> Experience
      </div>
      <div className="stack">
        {experience.map((job, i) => (
          <article className="job" key={job.company} style={{ top: `calc(var(--stack-top, clamp(96px, 13vh, 120px)) + ${i * 22}px)` }}>
            <div className="job-inner glass has-photo">
              <div className="job-text">
              <div className="job-head">
                <span className="job-num scribble-host">0{i + 1}<Scribble shape="ring" /></span>
                <span className="job-date">{job.date}</span>
                {job.current && <span className="tag-live">● Current</span>}
              </div>
              <h3>
                {job.role}
                <span> @ {job.company}</span>
              </h3>
              <ul>
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              </div>
              {job.image ? (
                <Photo src={job.image.src} alt={job.image.alt} caption={job.image.caption} className="job-photo" sizes="(max-width: 900px) 100vw, 30vw" />
              ) : (
                job.art && <JobArt kind={job.art} />
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
