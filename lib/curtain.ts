"use client";

import { gsap } from "gsap";

/*
  Full-screen curtain transition (replaces the old pixel wipe).
  A dark panel with softly curved leading and trailing edges sweeps across the screen, holds while
  whatever is underneath changes, then carries on and off the other side. A soft orange/lavender glow
  lines its curved edges; on page changes the destination's name breathes in the middle while it's closed.

  The element passed in is a fixed, full-screen layer containing `.curtain-panel`
  (optionally with a `.curtain-mark` inside it).
  If `onCovered` returns a promise, the curtain stays closed until it resolves.
*/
export function curtain(
  el: HTMLElement,
  fromBottom: boolean,
  onCovered: () => void | Promise<void>,
  { quick = false, label, index }: { quick?: boolean; label?: string; index?: string } = {}
): Promise<void> {
  return new Promise<void>((resolve) => {
    const panel = el.querySelector<HTMLElement>(".curtain-panel");
    if (!panel) {
      Promise.resolve(onCovered()).then(() => resolve());
      return;
    }
    const mark = label ? el.querySelector<HTMLElement>(".curtain-mark") : null;
    if (mark) {
      mark.querySelector(".curtain-index")!.textContent = index ?? "";
      mark.querySelector(".curtain-label")!.textContent = label!;
    }
    const H = window.innerHeight;
    const off = H * 1.2; // fully off screen, curve included
    const dir = fromBottom ? 1 : -1;
    const inDur = quick ? 0.6 : 0.78;
    const outDur = quick ? 0.7 : 0.9;

    gsap.killTweensOf(mark ? [panel, mark] : panel);
    el.classList.add("is-active");
    el.dataset.dir = fromBottom ? "up" : "down";
    gsap.set(panel, { y: off * dir });
    if (mark) gsap.set(mark, { opacity: 0, y: 14 * dir, filter: "blur(6px)" });

    const tl = gsap.timeline();
    tl.to(panel, { y: 0, duration: inDur, ease: "power4.inOut" });
    if (mark && !quick) tl.to(mark, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "power3.out" }, "-=0.25");
    tl.add(() => {
      tl.pause();
      Promise.resolve(onCovered()).then(() => {
        const out = gsap.timeline({
          delay: quick ? 0.04 : 0.12,
          onComplete: () => {
            el.classList.remove("is-active");
            resolve();
          },
        });
        if (mark && !quick) out.to(mark, { opacity: 0, y: -14 * dir, filter: "blur(6px)", duration: 0.35, ease: "power2.in" });
        out.to(panel, { y: -off * dir, duration: outDur, ease: "power4.inOut" }, mark && !quick ? "-=0.15" : 0);
      });
    });
  });
}
