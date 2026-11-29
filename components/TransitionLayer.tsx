"use client";

import { useEffect, useRef } from "react";
import { setWipeCanvas } from "@/lib/navigate";

// Lives in the root layout, so it survives route changes: the wipe that covers the old page
// is the same canvas that clears to reveal the new one.
export default function TransitionLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    setWipeCanvas(ref.current);
    return () => setWipeCanvas(null);
  }, []);
  return <canvas ref={ref} className="page-wipe" aria-hidden="true" />;
}
