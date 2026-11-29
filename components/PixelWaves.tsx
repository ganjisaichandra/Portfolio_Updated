"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createPixelWave } from "@/lib/pixelWave";

// Wires the pixel-wave effect to every element marked with `data-pixel`:
//   data-pixel="both" (default) — forms as it scrolls into view, dissolves as it scrolls out either way
//   data-pixel="in"             — forms on the way in, dissolves only when scrolled back out below
//                                 (for sticky elements, which stay on screen after they pass)
// Mount once, after <main>, so every section has rendered its markers.
export default function PixelWaves() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvas.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fx = createPixelWave(canvas.current);
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-pixel]"));
    const rx = () => 0.15 + Math.random() * 0.7; // wave origin somewhere along the entry edge

    const triggers = els.map((el) => {
      const both = el.dataset.pixel !== "in";
      fx.hide(el);
      return ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        end: "bottom 12%",
        onEnter: () => fx.form(el, { x: rx(), y: 1 }), // scrolling down: rises from the bottom edge
        onEnterBack: () => fx.form(el, { x: rx(), y: 0 }), // scrolling up: falls from the top edge
        onLeave: both ? () => fx.unform(el, { x: rx(), y: 1 }) : undefined, // drains away top-first
        onLeaveBack: () => fx.unform(el, { x: rx(), y: 0 }), // drains away bottom-first
      });
    });

    return () => {
      triggers.forEach((t) => t.kill());
      fx.destroy();
      els.forEach((el) => (el.style.clipPath = ""));
    };
  }, []);

  return <canvas ref={canvas} className="pixel-waves" aria-hidden="true" />;
}
