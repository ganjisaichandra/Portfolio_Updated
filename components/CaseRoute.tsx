"use client";

import { useEffect, useRef, useState } from "react";
import { store } from "@/lib/store";

/*
  A case study's route bar, like the one on the ride: each section of the page is a stop.
  It fills as you read, names the section you're in, and a click glides to any section.
*/
type Section = { el: HTMLElement; label: string };

// headings with the letter-wave effect hold their text twice (the letters and a copy for the wave)
const clean = (t: string) => {
  const s = t.replace(/\s+/g, " ").trim();
  const h = s.length / 2;
  return Number.isInteger(h) && s.slice(0, h) === s.slice(h) ? s.slice(0, h) : s;
};

export default function CaseRoute() {
  const [stops, setStops] = useState<Section[]>([]);
  const fill = useRef<HTMLSpanElement>(null);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const root = useRef<HTMLElement>(null);

  // the page's sections: the hero, then every block with a heading
  useEffect(() => {
    const find = () => {
      const hero = document.querySelector<HTMLElement>("main.is-case .cs-hero");
      const blocks = Array.from(document.querySelectorAll<HTMLElement>("main.is-case .cs-block")).filter((b) => b.querySelector(".cs-h2"));
      const list: Section[] = [];
      if (hero) list.push({ el: hero, label: "Overview" });
      blocks.forEach((b) => {
        const eyebrow = b.querySelector(".cs-eyebrow")?.textContent?.trim();
        const h2 = clean(b.querySelector(".cs-h2")?.textContent ?? "");
        list.push({ el: b, label: eyebrow || h2 });
      });
      setStops(list);
    };
    const t = setTimeout(find, 50);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!stops.length) return;
    let raf = 0;
    const tops = () => stops.map((s) => s.el.getBoundingClientRect().top + window.scrollY);
    const tick = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      const p = max > 0 ? y / max : 0;
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
      const t = tops();
      let cur = 0;
      t.forEach((top, i) => { if (top - window.innerHeight * 0.4 <= y) cur = i; });
      dots.current.forEach((d, i) => {
        d?.classList.toggle("is-passed", i <= cur);
        d?.classList.toggle("is-current", i === cur);
      });
      // hide at the very top and over the footer tiles
      root.current?.classList.toggle("is-on", y > 120 && p < 0.985);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stops]);

  const go = (s: Section) => {
    const y = s.el.getBoundingClientRect().top + window.scrollY - 96;
    if (store.lenis) store.lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  if (stops.length < 2) return null;
  return (
    <nav ref={root} className="case-route" aria-label="Sections of this case study">
      <span className="case-route-track" aria-hidden="true"><span ref={fill} /></span>
      {stops.map((s, i) => (
        <button
          key={i}
          type="button"
          ref={(el) => { dots.current[i] = el; }}
          style={{ left: `calc(var(--inset) + (100% - 2 * var(--inset)) * ${i / (stops.length - 1)})` }}
          onClick={() => go(s)}
          aria-label={`Go to ${s.label}`}
        >
          <span className="case-route-label">{s.label}</span>
        </button>
      ))}
    </nav>
  );
}
