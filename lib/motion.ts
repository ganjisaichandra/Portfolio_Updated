"use client";

// Small helpers shared by the anime.js effects.

/** False when the visitor has asked for reduced motion: every anime.js effect stays still then. */
export const motionOK = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True on a device with a mouse or trackpad (hover effects and dragging need one). */
export const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Runs `cb` once, the first time `el` scrolls into view. Returns a function that cancels it. */
export function onceInView(el: Element, cb: () => void, threshold = 0.25): () => void {
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      cb();
    },
    { threshold }
  );
  io.observe(el);
  return () => io.disconnect();
}
