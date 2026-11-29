"use client";

import { useEffect, useRef, useState } from "react";
import { figmaCommunity } from "@/lib/data";

// Figma Community reach: the top file's view count, counting up when it comes into view.

// 4800 → "4.8K", 7000 → "7K", 12400 → "12K"; one decimal below 10K, never a trailing ".0"
const fmt = (n: number) => {
  if (n < 1000) return Math.round(n).toLocaleString("en-US");
  const k = n / 1000;
  return `${k < 10 ? String(Math.round(k * 10) / 10) : Math.round(k)}K`;
};

export function useCountUp(target: number, ms = 1600) {
  const ref = useRef<HTMLElement | null>(null);
  const [value, setValue] = useState(target); // server render + reduced motion show the real number
  const [done, setDone] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setValue(0);
    setDone(false);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        setValue(target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) raf = requestAnimationFrame(tick);
        else setDone(true);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target, ms]);

  return { ref, text: fmt(value), done };
}

// little bar chart: views climbing over time (decorative)
const BARS = [18, 24, 22, 31, 38, 35, 46, 52, 49, 61, 70, 78, 74, 88, 100];

export function FigmaMark({ className = "" }: { className?: string }) {
  return (
    <svg className={`figma-mark ${className}`} viewBox="0 0 38 57" aria-hidden="true">
      <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
      <path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
      <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
      <path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
      <path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
    </svg>
  );
}

/** Content of the home-grid tile (the tile itself is the link). */
export function FigmaStatTile() {
  const { top, handle } = figmaCommunity;
  const { ref, text } = useCountUp(top.views);
  return (
    <div className="tile-body fs-tile">
      <p className="tile-label"><FigmaMark /> Figma Community</p>
      <div className="fs-bars" aria-hidden="true">{BARS.map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 40}ms` }} />)}</div>
      <p className="fs-num"><b ref={ref}>{text}</b><span>views</span></p>
      <p className="tile-meta">{top.title || "Top community file"} · {handle}</p>
    </div>
  );
}

/** Stand-alone panel (Work page). */
export function FigmaStatPanel() {
  const { top, handle, profile } = figmaCommunity;
  const { ref, text } = useCountUp(top.views);
  const href = top.url || profile;
  return (
    <a className="fs-panel" href={href} target="_blank" rel="noopener noreferrer" data-cursor="Figma ↗">
      <span className="fs-panel-head"><FigmaMark /> Figma Community <em>{handle}</em></span>
      <span className="fs-bars" aria-hidden="true">{BARS.map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 40}ms` }} />)}</span>
      <span className="fs-num"><b ref={ref}>{text}</b><span>views</span></span>
      <span className="fs-caption">{top.title ? <>on <strong>{top.title}</strong>, my most-viewed community file.</> : "on my most-viewed community file."}</span>
      <span className="fs-cta">View on Figma ↗</span>
    </a>
  );
}
