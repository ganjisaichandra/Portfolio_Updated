"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
  Camera moves: the page behaves as if a camera is moving around the content.
  - Every element marked `data-camera` swings in as it scrolls into view (tilted back, pushed away,
    a little to one side), settles flat while it's in the middle of the screen, then tips away as it
    leaves. Neighbouring blocks orbit from opposite sides. `data-camera="soft"` uses gentler angles.
  - On the home grid (`.bento`), the camera eases in from a low angle on load, then follows the
    cursor with a slight tilt.
  Desktop with a mouse only; phones and reduced-motion settings get a still page.
  Mount once, after <main>, so every page has rendered its markers.
*/
export default function Camera() {
  useEffect(() => {
    const ok = window.matchMedia("(min-width: 901px) and (hover: hover) and (prefers-reduced-motion: no-preference)").matches;
    if (!ok) return;

    const ctx = gsap.context(() => {
      // ---------- scroll camera ----------
      gsap.utils.toArray<HTMLElement>("[data-camera]").forEach((el, i) => {
        const soft = el.dataset.camera === "soft";
        const k = soft ? 0.55 : 1;
        const side = i % 2 ? -1 : 1; // alternate the orbit direction
        gsap.set(el, { transformPerspective: 1600, transformOrigin: "50% 50%", force3D: true });
        // in: from below, tilted back and set deeper, sweeping in from one side
        gsap.fromTo(
          el,
          { rotateX: 16 * k, rotateY: 9 * side * k, z: -240 * k, y: 70 * k, opacity: 0.35 },
          {
            rotateX: 0, rotateY: 0, z: 0, y: 0, opacity: 1, ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: 0.9 },
          }
        );
        // out: tips away over the top as it leaves
        gsap.fromTo(
          el,
          { rotateX: 0, rotateY: 0, z: 0, y: 0, opacity: 1 },
          {
            rotateX: -11 * k, rotateY: -6 * side * k, z: -180 * k, y: -50 * k, opacity: 0.55, ease: "power2.in", immediateRender: false,
            scrollTrigger: { trigger: el, start: "bottom 55%", end: "bottom top", scrub: 0.9 },
          }
        );
      });

      // ---------- home: establishing shot + cursor-led camera ----------
      const grid = document.querySelector<HTMLElement>(".bento");
      if (grid) {
        gsap.set(grid, { transformPerspective: 2000, transformOrigin: "50% 60%", rotateX: 0, rotateY: 0 });
        // the cursor takes over the camera once the establishing shot has landed; the tilt eases toward
        // the cursor every frame and the loop sleeps once it has caught up
        let live = false;
        const aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
        const follow = () => {
          cur.x += (aim.x - cur.x) * 0.06;
          cur.y += (aim.y - cur.y) * 0.06;
          gsap.set(grid, { rotateX: cur.x, rotateY: cur.y });
          if (Math.abs(aim.x - cur.x) < 0.01 && Math.abs(aim.y - cur.y) < 0.01) gsap.ticker.remove(follow);
        };
        const wake = () => { if (live) { gsap.ticker.remove(follow); gsap.ticker.add(follow); } };
        gsap.from(grid, {
          rotateX: 12, rotateY: -6, z: -160, y: 40, duration: 1.8, ease: "expo.out", delay: 0.1,
          onComplete: () => { live = true; wake(); },
        });
        const onMove = (e: PointerEvent) => {
          aim.x = -(e.clientY / window.innerHeight - 0.5) * 3.5;
          aim.y = (e.clientX / window.innerWidth - 0.5) * 4.5;
          wake();
        };
        const onLeave = () => { aim.x = 0; aim.y = 0; wake(); };
        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        return () => {
          gsap.ticker.remove(follow);
          window.removeEventListener("pointermove", onMove);
          document.documentElement.removeEventListener("pointerleave", onLeave);
        };
      }
    });

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  return null;
}
