"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { graphics } from "@/lib/data";
import { store } from "@/lib/store";
import CurvedLensCarousel, { type LensSlide } from "@/components/ui/3d-curved-carousel";

const N = graphics.length;

// The designs as lens-carousel slides (module level so the array is stable between renders)
const slides: LensSlide[] = graphics.map((g) => ({
  kicker: g.kind,
  title: g.title,
  caption: g.alt,
  image: g.src,
  alt: g.alt,
  aspect: g.w / g.h,
}));

/*
  AI Graphic Design: a WebGL "curved lens" carousel. The centre card reads flat, the outer ones bend
  and stretch with a chromatic fringe. Drag / flick / arrows / ← → keys; click a side card to bring it
  forward, click the centre card to open it full screen.
*/
export default function Graphics() {
  const [open, setOpen] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // ----- full-screen viewer -----
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((dir: number) => setOpen((o) => (o === null ? o : (o + dir + N) % N)), []);

  useEffect(() => {
    if (open === null) return;
    store.lenis?.stop();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      store.lenis?.start();
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  return (
    <section id="graphics" className="gfx-lens" aria-label="AI Graphic Design">
      <CurvedLensCarousel
        slides={slides}
        label={<>04 — AI Graphic Design</>}
        hint="Drag · click to view"
        background="transparent"
        ink="#F4F1EC"
        font="var(--font-grotesk), system-ui, sans-serif"
        height="100svh"
        bend={0.55}
        cardFill={0.5}
        fit="natural"
        lift={0}
        onOpen={setOpen}
      />

      {mounted && open !== null && createPortal(
        <div className="gfx-lightbox" role="dialog" aria-modal="true" aria-label={graphics[open].title} onClick={close}>
          <figure onClick={(e) => e.stopPropagation()}>
            <div className="gfx-lightbox-img">
              <Image src={graphics[open].src} alt={graphics[open].alt} width={graphics[open].w} height={graphics[open].h} sizes="(max-width: 900px) 92vw, 80vw" priority />
            </div>
            <figcaption>
              <span>{String(open + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</span>
              <strong>{graphics[open].title}</strong>
              <em>{graphics[open].kind}</em>
            </figcaption>
          </figure>
          <button className="gfx-nav prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); step(-1); }}>←</button>
          <button className="gfx-nav next" aria-label="Next" onClick={(e) => { e.stopPropagation(); step(1); }}>→</button>
          <button className="gfx-close" aria-label="Close" onClick={close}>✕</button>
        </div>,
        document.body
      )}
    </section>
  );
}
