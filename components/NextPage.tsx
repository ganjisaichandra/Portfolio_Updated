"use client";

import { usePathname, useRouter } from "next/navigation";
import { goToStop, navigate } from "@/lib/navigate";
import { projects } from "@/lib/data";

// End-of-page tiles on a case study: back to the Work city on the ride, or on to the next case study.
export default function NextPage() {
  const router = useRouter();
  const path = usePathname();
  const cases = projects.filter((p) => p.href.startsWith("/work/"));
  const i = cases.findIndex((p) => p.href === path);
  if (i < 0) return null;
  const next = cases[(i + 1) % cases.length];

  return (
    <nav className="next-page" aria-label="Continue" data-camera="soft">
      <a href="/work" className="next-tile next-home" onClick={(e) => { e.preventDefault(); goToStop(router, "work"); }} data-cursor="Ride">
        <small>Back to the ride</small>
        <span>Work</span>
        <i className="next-road" aria-hidden="true" />
      </a>
      {next && next.href !== path && (
        <a href={next.href} className="next-tile next-forward" onClick={(e) => { e.preventDefault(); navigate(router, next.href); }} data-cursor="Next">
          <small>Next case study</small>
          <span>{next.title}</span>
          <i className="next-arrow" aria-hidden="true">→</i>
        </a>
      )}
    </nav>
  );
}
