"use client";

import { curtain } from "./curtain";
import { projects } from "./data";
import { store } from "./store";
import { STOPS } from "./ride";

// Page-to-page navigation with the full-screen curtain:
// close the curtain → push the new route → wait until the new page has mounted → lift it.

type Router = { push: (href: string, options?: { scroll?: boolean }) => void };

export const pages = [
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/work", label: "Work" },
  { href: "/graphics", label: "Graphics" },
  { href: "/skills", label: "Skills" },
  { href: "/contact", label: "Contact" },
] as const;

export const READY = "site:ready";

// The order the wheel walks through: past the end of a page → the next one, above its top → the previous one.
export function neighbourPage(path: string, dir: 1 | -1): string | null {
  if (path.startsWith("/work/")) return dir > 0 ? "/graphics" : "/work"; // case studies sit inside Work
  const order = ["/", ...pages.map((p) => p.href)];
  const i = order.indexOf(path);
  if (i < 0) return null;
  return order[i + dir] ?? null;
}

let layer: HTMLElement | null = null;
let busy = false;

export function setWipeCanvas(el: HTMLElement | null) {
  layer = el;
}

export function navigate(router: Router, href: string) {
  if (busy || href === window.location.pathname) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // scroll: false — SmoothScroll positions the new page itself (top, or bottom when scrolling back)
  if (!layer || reduce) return router.push(href, { scroll: false });

  busy = true;
  // the curtain shows where you're going: "02 Experience", "Home", "Case study CardLink"
  const i = pages.findIndex((p) => p.href === href);
  const caseStudy = href.startsWith("/work/");
  const city = href === "/" && store.rideTo ? STOPS.find((s) => s.id === store.rideTo) : undefined;
  const label = city ? city.city : i >= 0 ? pages[i].label : caseStudy ? projects.find((p) => p.href === href)?.title ?? "Case study" : "Home";
  const index = city ? "Ride to" : i >= 0 ? String(i + 1).padStart(2, "0") : caseStudy ? "Case study" : "";
  curtain(layer, true, () =>
    new Promise<void>((resolve) => {
      const done = () => {
        window.removeEventListener(READY, done);
        clearTimeout(timer);
        resolve();
      };
      window.addEventListener(READY, done);
      const timer = setTimeout(done, 2500); // never leave the screen black
      router.push(href, { scroll: false });
    }),
    { label, index }
  ).finally(() => (busy = false));
}

/*
  The home page is the ride, and each old section page is now a city on it. Nav links keep their
  hrefs (the old URLs redirect to their city, see next.config.ts), but a click rides to the city:
  on the home page straight away, from a case study by going home first.
*/
export const RIDE_GO = "ride:go"; // detail: a STOPS id — ride to that city
export const RIDE_AT = "ride:at"; // detail: a STOPS id — the city now on screen

export const STOP_FOR: Record<string, string> = {
  "/": "start", "/about": "about", "/experience": "hawky", "/work": "work",
  "/graphics": "graphics", "/skills": "skills", "/contact": "contact",
};
/** The nav link that a city belongs to (the three jobs all sit under Experience). */
export const HREF_FOR: Record<string, string> = {
  start: "/", about: "/about", hawky: "/experience", zanskar: "/experience", nitap: "/experience",
  work: "/work", skills: "/skills", graphics: "/graphics", contact: "/contact",
};

export function goToStop(router: Router, id: string) {
  if (window.location.pathname === "/") {
    window.dispatchEvent(new CustomEvent(RIDE_GO, { detail: id }));
    return;
  }
  store.rideTo = id;
  navigate(router, "/");
}
