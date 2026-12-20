"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import SmoothScroll from "./SmoothScroll";
import Cursor from "./Cursor";
import Nav from "./Nav";
import Reveal from "./Reveal";
import Camera from "./Camera";
import AnimeFX from "./anime/AnimeFX";
import NextPage from "./NextPage";
import CaseRoute from "./CaseRoute";
import { READY } from "@/lib/navigate";

// Everything a page needs around its content: smooth scrolling, cursor, nav, the scroll
// reveal. Each page mounts its own shell, so every
// scroll-driven effect is measured fresh for that page.
// each case study takes the colour of its project, like a city on the ride
const CASE_COLOR: Record<string, string> = { "/work/cardlink": "#FF8A3D", "/work/fintech": "#3B7DD8" };

export default function SiteShell({ children, home = false, nav = true, quick = false }: { children: React.ReactNode; home?: boolean; nav?: boolean; quick?: boolean }) {
  const path = usePathname();
  const caseStudy = path.startsWith("/work/");
  useEffect(() => {
    // tell a running page transition that the new page is on screen
    let r2 = 0;
    const r1 = requestAnimationFrame(() => (r2 = requestAnimationFrame(() => window.dispatchEvent(new Event(READY)))));
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, []);

  return (
    <SmoothScroll>
      <Cursor />
      {nav && <Nav />}
      <main
        id="top"
        className={`${home ? "is-home" : "is-page"}${nav ? "" : " no-nav"}${caseStudy ? " is-case" : ""}${quick ? " is-quick" : ""}`}
        style={caseStudy ? { ["--city" as string]: CASE_COLOR[path] ?? "#FF8A3D" } : undefined}
      >
        {children}
        {!home && <NextPage />}
      </main>
      {caseStudy && <div style={{ ["--case-city" as string]: CASE_COLOR[path] ?? "#FF8A3D" }}><CaseRoute /></div>}
      <Reveal />
      <Camera />
      <AnimeFX />
    </SmoothScroll>
  );
}
