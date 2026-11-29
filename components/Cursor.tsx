"use client";

import { useEffect, useState } from "react";
import { WakeGlyph } from "./ui/background-ascii-wake";

// The site cursor: the system pointer (an arrow, or a hand over links and buttons)
// plus the ASCII wake trailing behind it. No custom dot, ring or hover bubble.
export default function Cursor() {
  const [fine, setFine] = useState(false); // only for a mouse / trackpad, not touch

  useEffect(() => {
    setFine(window.matchMedia("(hover: hover)").matches);
  }, []);

  if (!fine) return null;
  return (
    <div className="cursor-wake" aria-hidden="true">
      <WakeGlyph track="window" ambient={0} cellSize={14} linger={2.2} />
    </div>
  );
}
