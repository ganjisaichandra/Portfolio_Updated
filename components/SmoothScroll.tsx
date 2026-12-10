"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { store } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);
// mobile browsers resize the viewport when the address bar hides — don't recalculate pins for that
ScrollTrigger.config({ ignoreMobileResize: true });

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Free, smooth scrolling: wheel and trackpad input glide on an exponential ease-out, so the page
    // follows your hand and settles softly (trackpad momentum included). Touch devices keep their own
    // native momentum scrolling. Nested scroll areas (the message box) scroll on their own.
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reduce,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
      syncTouch: false,
      allowNestedScroll: true,
      anchors: true,
    });
    store.lenis = lenis;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    // arrived by scrolling up from the next page: open this one at its bottom, otherwise at its top.
    // The flag is cleared on a timer, not here, because React's dev strict mode mounts twice.
    if (store.arriveAt === "end") {
      setTimeout(() => { store.arriveAt = null; }, 0);
      ScrollTrigger.refresh();
      const bottom = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, bottom); // set the window directly: Lenis may already think it is there
      lenis.scrollTo(bottom, { immediate: true, force: true });
      ScrollTrigger.update();
    } else {
      window.scrollTo(0, 0);
    }

    lenis.on("scroll", (l: Lenis) => {
      store.velocity = l.velocity;
      ScrollTrigger.update();
    });
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const onMove = (e: PointerEvent) => {
      store.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      store.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
      store.mousePx.x = e.clientX;
      store.mousePx.y = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Fonts & images change the page height after load; recalculate every pin when they do.
    let t: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(t);
      t = setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    let lastH = 0;
    const ro = new ResizeObserver(([entry]) => {
      const h = Math.round(entry.contentRect.height);
      if (Math.abs(h - lastH) > 4) { lastH = h; refresh(); }
    });
    ro.observe(document.querySelector("main") ?? document.body);

    return () => {
      gsap.ticker.remove(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("load", refresh);
      ro.disconnect();
      clearTimeout(t);
      lenis.destroy();
      store.lenis = null;
    };
  }, []);

  return <>{children}</>;
}
