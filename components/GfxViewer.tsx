"use client";

import { useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { graphics } from "@/lib/data";
import { store } from "@/lib/store";

/** Full-screen viewer for the graphic designs: ← → to browse, Esc or a click outside to close. */
export default function GfxViewer({ index, onChange }: { index: number | null; onChange: (i: number | null) => void }) {
  const N = graphics.length;
  const close = useCallback(() => onChange(null), [onChange]);
  const step = useCallback((d: number) => { if (index !== null) onChange((index + d + N) % N); }, [index, onChange, N]);

  useEffect(() => {
    if (index === null) return;
    store.lenis?.stop();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") { e.stopImmediatePropagation(); step(1); }
      if (e.key === "ArrowLeft") { e.stopImmediatePropagation(); step(-1); }
    };
    window.addEventListener("keydown", onKey, true); // before the ride's own ← → keys
    return () => {
      window.removeEventListener("keydown", onKey, true);
      store.lenis?.start();
      document.body.style.overflow = "";
    };
  }, [index, close, step]);

  if (index === null) return null;
  const g = graphics[index];
  return createPortal(
    <div className="gfx-lightbox" role="dialog" aria-modal="true" aria-label={g.title} onClick={close}>
      <figure onClick={(e) => e.stopPropagation()}>
        <div className="gfx-lightbox-img" style={{ aspectRatio: `${g.w} / ${g.h}`, width: `min(88vw, calc(74vh * ${g.w / g.h}))` }}>
          <Image src={g.src} alt={g.alt} width={g.w} height={g.h} sizes="(max-width: 900px) 92vw, 80vw" priority />
        </div>
        <figcaption>
          <span>{String(index + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</span>
          <strong>{g.title}</strong>
          <em>{g.kind}</em>
        </figcaption>
      </figure>
      <button className="gfx-nav prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); step(-1); }}>←</button>
      <button className="gfx-nav next" aria-label="Next" onClick={(e) => { e.stopPropagation(); step(1); }}>→</button>
      <button className="gfx-close" aria-label="Close" onClick={close}>✕</button>
    </div>,
    document.body
  );
}
