"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Scroll reveal for every element marked `data-reveal` (replaces the old pixel waves).
// As an element comes into view it rises a little, sharpens out of a soft blur and unmasks from
// the bottom up; elements entering together arrive in a gentle stagger. Each one reveals once.
// Mount once, after <main>, so every section has rendered its markers.
export default function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    if (!els.length) return;

    gsap.set(els, { opacity: 0, y: 46, filter: "blur(10px)", clipPath: "inset(14% 0% 0% 0% round 24px)" });
    const show = (batch: Element[]) =>
      gsap.to(batch, {
        opacity: 1, y: 0, filter: "blur(0px)", clipPath: "inset(0% 0% 0% 0% round 24px)",
        duration: 1.4, ease: "expo.out", stagger: 0.09, overwrite: true,
        clearProps: "opacity,transform,filter,clipPath",
      });
    const triggers = ScrollTrigger.batch(els, {
      start: "top 92%",
      once: true,
      onEnter: show,
      onLeave: show, // already scrolled past (e.g. arriving at the bottom of a page)
    });

    return () => {
      triggers.forEach((t) => t.kill());
      gsap.set(els, { clearProps: "opacity,transform,filter,clipPath" });
    };
  }, []);

  return null;
}
