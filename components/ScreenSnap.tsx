"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRouter } from "next/navigation";
import { store } from "@/lib/store";
import { navigate, neighbourPage } from "@/lib/navigate";
import { curtain } from "@/lib/curtain";

/*
  Screen-by-screen navigation: the page never free-scrolls.
  One wheel gesture / swipe / arrow key = one screen.
  - Moving into a different section: a quick full-screen curtain sweeps over the page,
    the page jumps underneath, and the curtain lifts.
  - Inside a section marked data-snap="free" (the Motion reel), the wheel scrubs smoothly instead
    of stepping; at its first/last frame a fresh gesture moves on to the neighbouring screen.
  - Past the last screen of a page the wheel moves on to the next page (Home → About → … → Contact);
    above the first screen it goes back to the previous page, opened at its bottom.
  - Touch devices are left alone: they scroll natively (with momentum).
  - Moving within a tall or pinned section (hero, experience, work, motion…): the page glides
    exactly one screen, so the scroll-driven animations still play.
  Screens are re-measured whenever ScrollTrigger refreshes (load, resize, font swap).
*/

type Point = { y: number; block: number };
// a free zone: a scrubbed, pinned section (marked data-snap="free") that the wheel scrolls smoothly
type Zone = { start: number; end: number };

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const NEXT = new Set(["ArrowDown", "PageDown", " ", "Spacebar"]);
const PREV = new Set(["ArrowUp", "PageUp"]);

export default function ScreenSnap() {
  const layer = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    // Phones and tablets keep native momentum scrolling — screen-by-screen paging fights the finger.
    // (Links, tiles and "Next" still change page with the curtain; see lib/navigate.ts.)
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let points: Point[] = [];
    let zones: Zone[] = [];
    let busy = false;
    // start disarmed: momentum from the gesture that brought us to this page must not page on again.
    // It arms once the wheel has been quiet (every wheel event pushes this back).
    let armed = false;
    let lastWheel = 0;
    let quiet: ReturnType<typeof setTimeout> | undefined = setTimeout(() => { armed = true; }, 500);
    let touchY: number | null = null;

    const scrollY = () => store.lenis?.scroll ?? window.scrollY;

    // ---- measure: each child of <main> is a section (pinned ones are wrapped in a taller pin-spacer)
    const measure = () => {
      const main = document.querySelector("main");
      if (!main) return;
      const vh = window.innerHeight;
      const max = Math.max(0, document.documentElement.scrollHeight - vh);
      const sy = window.scrollY;
      const blocks = Array.from(main.children)
        .map((el) => {
          const top = el.getBoundingClientRect().top + sy;
          const free = el.matches('[data-snap="free"]') || !!el.querySelector('[data-snap="free"]');
          return { start: top, end: top + (el as HTMLElement).offsetHeight, free };
        })
        .filter((b) => b.end > b.start);

      // short strips (the marquee, the footer) ride along with a neighbour instead of getting a screen
      for (let i = 0; i < blocks.length; i++) {
        if (blocks[i].end - blocks[i].start >= vh * 0.6) continue;
        if (i + 1 < blocks.length) blocks[i + 1].start = blocks[i].start;
        else if (i > 0) blocks[i - 1].end = blocks[i].end;
        blocks.splice(i--, 1);
      }

      const next: Point[] = [];
      const nextZones: Zone[] = [];
      blocks.forEach((b, bi) => {
        const start = Math.min(b.start, max);
        const end = Math.min(b.end - vh, max);
        const span = end - start;
        if (b.free && span > 4) nextZones.push({ start, end });
        // tall sections are split into evenly spaced screens that land exactly on their last one
        const stepH = vh - Math.min(120, vh * 0.14); // overlap each step so content under the fixed nav is seen
        const n = span > vh * 0.15 ? Math.max(1, Math.ceil(span / stepH - 0.15)) : 0;
        for (let k = 0; k <= n; k++) next.push({ y: n ? start + (span * k) / n : start, block: bi });
      });
      next.sort((a, b) => a.y - b.y);
      points = next.filter((p, i) => i === 0 || p.y - next[i - 1].y > 4);
      zones = nextZones;
    };

    const zoneAt = (y: number) => zones.find((z) => y >= z.start - 2 && y <= z.end + 2);
    const clampTo = (z: Zone, y: number) => Math.max(z.start, Math.min(z.end, y));

    const nearest = (y: number) => {
      let best = 0;
      points.forEach((p, i) => { if (Math.abs(p.y - y) < Math.abs(points[best].y - y)) best = i; });
      return best;
    };

    const finish = () => {
      busy = false;
      if (performance.now() - lastWheel > 160) armed = true;
    };

    const go = (index: number) => {
      const lenis = store.lenis;
      if (!lenis || !points.length) return;
      const from = nearest(scrollY());
      const to = Math.max(0, Math.min(points.length - 1, index));
      const target = points[to];
      if (Math.abs(target.y - scrollY()) < 2) return;
      busy = true;

      const crossing = points[from].block !== target.block;
      if (crossing && !reduce && layer.current) {
        curtain(layer.current, to > from, () => {
          lenis.scrollTo(target.y, { immediate: true, force: true });
          ScrollTrigger.update();
        }, { quick: true }).then(finish);
      } else {
        lenis.scrollTo(target.y, { duration: reduce ? 0.01 : 1.15, easing: easeInOut, force: true, onComplete: finish });
      }
    };

    // past the last screen → the next page; above the first → the previous page (opened at its bottom)
    const changePage = (dir: 1 | -1) => {
      const href = neighbourPage(window.location.pathname, dir);
      if (!href) return;
      if (dir < 0) store.arriveAt = "end";
      navigate(router, href);
    };

    const step = (dir: 1 | -1) => {
      if (busy || !points.length) return;
      const y = scrollY();
      const cur = nearest(y);
      const off = y - points[cur].y;
      // if a resize left the page between screens, settle onto the screen in the direction of travel
      const to = Math.abs(off) > 2 && Math.sign(off) === -dir ? cur : cur + dir;
      if (to < 0 || to > points.length - 1) return changePage(dir);
      go(to);
    };

    // ---- input: when a modal (menu / lightbox) has stopped Lenis, let it scroll natively
    const blocked = () => !store.lenis || store.lenis.isStopped;

    const onWheel = (e: WheelEvent) => {
      if (blocked()) return;
      const lenis = store.lenis!;

      // inside a free zone the wheel scrubs smoothly (Lenis handles it) until the zone's edge;
      // leaving the zone takes a fresh gesture, so momentum can't fling you past it
      const z = busy ? undefined : zoneAt(scrollY());
      if (z && Math.abs(e.deltaY) >= 1) {
        const dir = e.deltaY > 0 ? 1 : -1;
        const target = lenis.targetScroll;
        const atEdge = dir > 0 ? target >= z.end - 1 : target <= z.start + 1;
        if (!atEdge) {
          lastWheel = performance.now();
          armed = false;
          clearTimeout(quiet);
          quiet = setTimeout(() => { if (!busy) armed = true; }, 220);
          // ~2.5× the usual distance per notch, so the reel doesn't take dozens of notches;
          // Lenis still eases toward the target, so it stays smooth
          e.preventDefault();
          e.stopImmediatePropagation();
          lenis.scrollTo(clampTo(z, target + e.deltaY * 2.5), { force: true });
          return;
        }
      }

      e.preventDefault();
      e.stopImmediatePropagation(); // Lenis must not move the page itself
      const now = performance.now();
      lastWheel = now;
      clearTimeout(quiet);
      quiet = setTimeout(() => { if (!busy) armed = true; }, 160); // trackpad inertia ends a gesture
      if (busy || !armed || Math.abs(e.deltaY) < 4) return;
      armed = false;
      step(e.deltaY > 0 ? 1 : -1);
    };
    const onTouchStart = (e: TouchEvent) => { touchY = blocked() ? null : e.touches[0].clientY; };
    const onTouchMove = (e: TouchEvent) => { if (!blocked() && e.cancelable) e.preventDefault(); };
    const onTouchEnd = (e: TouchEvent) => {
      if (touchY === null || blocked()) return;
      const dy = touchY - e.changedTouches[0].clientY;
      touchY = null;
      if (Math.abs(dy) <= 40 || busy) return;
      // in a free zone a swipe scrubs by a few times its length, then steps out at the edges
      const z = zoneAt(scrollY());
      if (z) {
        const y = scrollY();
        const atEdge = dy > 0 ? y >= z.end - 1 : y <= z.start + 1;
        if (!atEdge) {
          busy = true;
          store.lenis!.scrollTo(clampTo(z, y + dy * 3), { duration: 1, easing: easeInOut, force: true, onComplete: finish });
          return;
        }
      }
      step(dy > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (blocked() || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      const dir = NEXT.has(e.key) && !e.shiftKey ? 1 : PREV.has(e.key) || (e.key === " " && e.shiftKey) ? -1 : 0;
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        if (!busy) go(e.key === "Home" ? 0 : points.length - 1);
        return;
      }
      if (!dir) return;
      e.preventDefault();
      step(dir);
    };

    // nav links, "View my work", "Back to top" → the screen nearest that target, same transition
    store.snapTo = (target) => {
      if (busy || !points.length) return;
      let y = 0;
      if (typeof target === "number") y = target;
      else {
        const el = document.querySelector(target);
        if (!el) return;
        y = el.getBoundingClientRect().top + window.scrollY;
      }
      let best = 0;
      points.forEach((p, i) => { if (Math.abs(p.y - y) < Math.abs(points[best].y - y)) best = i; });
      go(best);
    };

    measure();
    ScrollTrigger.addEventListener("refresh", measure);
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    document.documentElement.classList.add("screen-snap");

    return () => {
      ScrollTrigger.removeEventListener("refresh", measure);
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("screen-snap");
      clearTimeout(quiet);
      store.snapTo = null;
    };
  }, []);

  return (
    <div ref={layer} className="curtain screen-wipe" aria-hidden="true">
      <div className="curtain-panel" />
    </div>
  );
}
