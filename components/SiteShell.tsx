"use client";

import { useEffect } from "react";
import SmoothScroll from "./SmoothScroll";
import Cursor from "./Cursor";
import Nav from "./Nav";
import PixelWaves from "./PixelWaves";
import ScreenSnap from "./ScreenSnap";
import NextPage from "./NextPage";
import { READY } from "@/lib/navigate";

// Everything a page needs around its content: smooth scrolling, cursor, nav, the pixel
// reveal effect and screen-by-screen paging. Each page mounts its own shell, so every
// scroll-driven effect is measured fresh for that page.
export default function SiteShell({ children, home = false, nav = true }: { children: React.ReactNode; home?: boolean; nav?: boolean }) {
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
      <main id="top" className={`${home ? "is-home" : "is-page"}${nav ? "" : " no-nav"}`}>
        {children}
        {!home && <NextPage />}
      </main>
      <PixelWaves />
      <ScreenSnap />
    </SmoothScroll>
  );
}
