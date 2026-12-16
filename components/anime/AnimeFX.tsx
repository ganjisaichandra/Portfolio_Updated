"use client";

import { useEffect } from "react";
import { animate, scrambleText, spring, splitText, stagger, utils, type JSAnimation } from "animejs";
import { finePointer, motionOK, onceInView } from "@/lib/motion";

/*
  Site-wide anime.js effects. Mounted once per page by SiteShell, after <main>.
  1. Springy buttons: every pill button (.pill-btn, .tile-cta) swells on hover, squishes when
     pressed and bounces back on release; its round icon pops.
  2. Scrambled section labels: each .section-label decodes from random characters the first time
     it scrolls into view.
  3. Letter-wave headings: case study headings and project titles rise in letter by letter, and
     ripple again when hovered.
  GSAP still drives the rest of the site; these only touch elements GSAP leaves alone.
  Everything stays still for visitors who prefer reduced motion.
*/

const BUTTONS = ".pill-btn, .tile-cta";
const ICONS = ".pill-btn-icon, .tile-cta-icon";
const WAVE_HEADINGS = ".cs-h2, .project h3";

const springy = () => spring({ bounce: 0.55, duration: 450 });

function springButtons() {
  const hovered = new Set<Element>();
  const btnOf = (e: Event) => (e.target as Element | null)?.closest?.(BUTTONS) ?? null;

  const over = (e: PointerEvent) => {
    const b = btnOf(e);
    if (!b || e.pointerType !== "mouse" || b.contains(e.relatedTarget as Node | null)) return;
    hovered.add(b);
    animate(b, { scale: 1.06, ease: springy() });
    const icon = b.querySelector(ICONS);
    if (icon) animate(icon, { scale: [0.55, 1], ease: spring({ bounce: 0.6, duration: 500 }) });
  };
  const out = (e: PointerEvent) => {
    const b = btnOf(e);
    if (!b || b.contains(e.relatedTarget as Node | null)) return;
    hovered.delete(b);
    animate(b, { scale: 1, ease: springy() });
  };
  const down = (e: PointerEvent) => {
    const b = btnOf(e);
    if (b) animate(b, { scale: 0.92, duration: 120, ease: "out(3)" });
  };
  const up = (e: PointerEvent) => {
    const b = btnOf(e);
    if (b) animate(b, { scale: hovered.has(b) ? 1.06 : 1, ease: spring({ bounce: 0.65, duration: 550 }) });
  };

  document.addEventListener("pointerover", over);
  document.addEventListener("pointerout", out);
  document.addEventListener("pointerdown", down);
  document.addEventListener("pointerup", up);
  return () => {
    document.removeEventListener("pointerover", over);
    document.removeEventListener("pointerout", out);
    document.removeEventListener("pointerdown", down);
    document.removeEventListener("pointerup", up);
  };
}

function scrambleLabels() {
  const cleanups: (() => void)[] = [];
  document.querySelectorAll<HTMLElement>(".section-label").forEach((label) => {
    // the label is "<span>dot</span> Words": wrap the words so only they get scrambled.
    // (every span inside a label is styled as the dot, hence a <b>)
    let words = label.querySelector<HTMLElement>("b.sl-text");
    if (!words) {
      const text = [...label.childNodes].reverse().find((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (!text) return;
      words = document.createElement("b");
      words.className = "sl-text";
      label.insertBefore(words, text);
      words.appendChild(text);
    }
    const el = words;
    const original = el.textContent ?? "";
    let anim: JSAnimation | undefined;
    const stop = onceInView(label, () => {
      anim = animate(el, { innerHTML: scrambleText({ chars: "a-z0-9#%&", cursor: true, perturbation: 0.3 }) });
    }, 0.6);
    cleanups.push(() => {
      stop();
      anim?.pause();
      el.textContent = original;
    });
  });
  return () => cleanups.forEach((c) => c());
}

function waveHeadings() {
  const cleanups: (() => void)[] = [];
  document.querySelectorAll<HTMLElement>(WAVE_HEADINGS).forEach((h) => {
    const split = splitText(h, { words: true, chars: true });
    const chars = split.chars as HTMLElement[];
    utils.set(chars, { opacity: 0, y: "0.55em", rotate: 8 });

    const stop = onceInView(h, () => {
      animate(chars, {
        opacity: { to: 1, duration: 400, ease: "out(2)" },
        y: 0,
        rotate: 0,
        ease: spring({ bounce: 0.45, duration: 700 }),
        delay: stagger(16),
      });
    });

    // hovering a heading sends a ripple through its letters
    let rippling = false;
    const ripple = () => {
      if (rippling) return;
      rippling = true;
      animate(chars, {
        y: [0, "-0.14em", 0],
        duration: 420,
        ease: "inOut(2)",
        delay: stagger(14),
        onComplete: () => (rippling = false),
      });
    };
    const canHover = finePointer();
    if (canHover) h.addEventListener("pointerenter", ripple);

    cleanups.push(() => {
      stop();
      if (canHover) h.removeEventListener("pointerenter", ripple);
      utils.remove(chars);
      split.revert();
    });
  });
  return () => cleanups.forEach((c) => c());
}

export default function AnimeFX() {
  useEffect(() => {
    if (!motionOK()) return;
    const undo = [springButtons(), scrambleLabels(), waveHeadings()];
    return () => undo.forEach((u) => u());
  }, []);

  return null;
}
