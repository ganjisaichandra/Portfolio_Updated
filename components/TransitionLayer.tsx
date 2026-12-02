"use client";

import { useEffect, useRef } from "react";
import { setWipeCanvas } from "@/lib/navigate";

// Lives in the root layout, so it survives route changes: the curtain that covers the old page
// is the same one that lifts to reveal the new one (see lib/curtain.ts).
export default function TransitionLayer() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setWipeCanvas(ref.current);
    return () => setWipeCanvas(null);
  }, []);
  return (
    <div ref={ref} className="curtain page-wipe" aria-hidden="true">
      <div className="curtain-panel">
        <span className="curtain-mark">
          <small className="curtain-index" />
          <span className="curtain-label" />
        </span>
      </div>
    </div>
  );
}
