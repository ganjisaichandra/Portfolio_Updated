"use client";

import { usePathname, useRouter } from "next/navigation";
import { navigate, pages } from "@/lib/navigate";

// End-of-page tiles: back to the grid, or on to the next page.
export default function NextPage() {
  const router = useRouter();
  const path = usePathname();
  const i = pages.findIndex((p) => p.href === path);
  const caseStudy = path.startsWith("/work/");
  // a case study leads back to the work list; section pages lead on to the next section
  const next = caseStudy
    ? { href: "/work", label: "All work", small: "Back to" }
    : i >= 0 && i < pages.length - 1
      ? { href: pages[i + 1].href, label: pages[i + 1].label, small: `Next — 0${i + 2}` }
      : null;
  const go = (e: React.MouseEvent, href: string) => { e.preventDefault(); navigate(router, href); };
  if (path === "/contact") return null; // the footer closes that page

  return (
    <nav className="next-page" aria-label="Continue" data-camera="soft">
      <a href="/" className="next-tile next-home" onClick={(e) => go(e, "/")} data-cursor="Home">
        <small>Back to</small>
        <span>Home</span>
        <i className="next-grid" aria-hidden="true">{Array.from({ length: 9 }, (_, k) => <b key={k} />)}</i>
      </a>
      {next && (
        <a href={next.href} className="next-tile next-forward" onClick={(e) => go(e, next.href)} data-cursor="Next">
          <small>{next.small}</small>
          <span>{next.label}</span>
          <i className="next-arrow" aria-hidden="true">→</i>
        </a>
      )}
    </nav>
  );
}
