"use client";

import { useEffect, useRef } from "react";
import { animate, createDrawable } from "animejs";
import { motionOK, onceInView } from "@/lib/motion";

// Hand-drawn marks that draw themselves the first time they scroll into view:
// "underline" sits under its parent, "ring" loops around it. Put it inside the element to mark and
// give that element the .scribble-host class (position: relative).
const SHAPES = {
  underline: { viewBox: "0 0 200 20", d: "M3 13 C 30 6, 52 16, 80 10 S 132 5, 158 11 S 190 12, 197 7" },
  ring: { viewBox: "0 0 200 60", d: "M150 9 C 104 -3, 22 4, 9 27 C -3 48, 62 58, 116 53 C 176 47, 199 28, 171 12 C 152 2, 112 3, 86 8" },
};

export default function Scribble({ shape = "underline", delay = 250 }: { shape?: keyof typeof SHAPES; delay?: number }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const path = svg.querySelector("path")!;
    if (!motionOK()) return; // reduced motion: the line is simply there
    const [line] = createDrawable(path); // starts fully hidden
    let anim: ReturnType<typeof animate> | undefined;
    const stop = onceInView(svg, () => {
      anim = animate(line, { draw: ["0 0", "0 1"], duration: 1100, delay, ease: "inOut(3)" });
    }, 0.5);
    return () => {
      stop();
      anim?.revert();
      ["stroke-dasharray", "stroke-dashoffset", "pathLength"].forEach((a) => path.removeAttribute(a));
      path.style.strokeLinecap = "";
    };
  }, [delay]);

  return (
    <svg ref={ref} className={`scribble scribble-${shape}`} viewBox={SHAPES[shape].viewBox} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={SHAPES[shape].d} />
    </svg>
  );
}
