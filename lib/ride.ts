// The bike-ride home page: the route, and the live state shared by the 3D scene and the page.

export type Stop = {
  id: "start" | "about" | "hawky" | "zanskar" | "nitap" | "work" | "skills" | "graphics" | "contact";
  city: string; // the name on the road sign
  sub: string; // the sign's second line
  color: string; // sign board and the city's glow
};

export const STOPS: Stop[] = [
  { id: "start", city: "Sai Chandra", sub: "Portfolio ride - start", color: "#FF8A3D" },
  { id: "about", city: "About", sub: "Who I am", color: "#D0738A" },
  { id: "hawky", city: "Hawky.ai", sub: "Creative Strategist - now", color: "#8E6BD8" },
  { id: "zanskar", city: "Zanskar", sub: "UI/UX Designer - 2026", color: "#3B7DD8" },
  { id: "nitap", city: "NIT Andhra Pradesh", sub: "Graduated 2026", color: "#2E9C8A" },
  { id: "work", city: "Work", sub: "Selected projects", color: "#FF8A3D" },
  { id: "skills", city: "Skills", sub: "Design - Tools - Code", color: "#F4A462" },
  { id: "graphics", city: "Graphics", sub: "AI graphic design", color: "#D0738A" },
  { id: "contact", city: "Contact", sub: "Finish line - say hi", color: "#B7B0F0" },
];

// Distances along the road, in scene units (the road's shape is in lib/road.ts).
export const FIRST = 26; // distance of the first sign
export const SPACING = 72; // between two cities' signs
export const stopAt = (i: number) => FIRST + i * SPACING;
export const ROUTE_END = stopAt(STOPS.length - 1) + 14; // where the bike stops after the finish

// A city's cards show from just before its sign until the bike is most of the way to the next one.
const SHOW_BEFORE = 16;
const SHOW_AFTER = SPACING - 24;
export function stopIndexAt(distance: number): number {
  for (let i = STOPS.length - 1; i >= 0; i--) {
    const d = stopAt(i);
    if (distance >= d - SHOW_BEFORE) return distance <= d + SHOW_AFTER || i === STOPS.length - 1 ? i : -1;
  }
  return 0; // the start cards show before the first sign too
}

// Speed breakers: one in the countryside between every two cities, and one before the first sign.
export const BREAKER_DEPTH = 1.1; // along the road
export const BREAKER_HEIGHT = 0.13;
export const BREAKERS: number[] = [14, ...STOPS.slice(0, -1).map((_, i) => stopAt(i) + SPACING * 0.74)];

/** Height of the road surface at a distance (0 except on a speed breaker). */
export function roadHeight(distance: number): number {
  for (const b of BREAKERS) {
    const k = Math.abs(distance - b) / (BREAKER_DEPTH / 2);
    if (k < 1) return BREAKER_HEIGHT * Math.cos((k * Math.PI) / 2) ** 2;
  }
  return 0;
}

/** Where it rains: from just before the Zanskar sign to the NIT Andhra Pradesh sign. */
export const RAIN_FROM = FIRST + 3 * SPACING - 20;
export const RAIN_TO = FIRST + 4 * SPACING - 6;

/**
 * Time of day along the route: morning at the start, midday, afternoon, sunset, dusk, and night at the finish.
 * Each key: progress (0..1), sky top colour, horizon colour, sun colour, sun strength, night (0..1),
 * sun elevation (degrees above the horizon; negative = set).
 */
export const DAY_KEYS: [number, string, string, string, number, number, number][] = [
  [0.0, "#7fb3ea", "#ffe1bf", "#ffe6c4", 2.4, 0, 14],
  [0.28, "#3f86e0", "#d4e7ff", "#fff8ec", 3.0, 0, 58],
  [0.55, "#4a82d4", "#ffe6c6", "#ffdcae", 2.6, 0, 32],
  [0.76, "#41377a", "#ff8f5a", "#ff9a62", 1.6, 0.3, 4],
  [0.88, "#1b1640", "#6a3a6a", "#b07aa8", 0.45, 0.8, -8],
  [1.0, "#060716", "#191634", "#8a96d8", 0.22, 1, -25],
];

/** Distance to the nearest speed breaker. */
export const toBreaker = (distance: number) => Math.min(...BREAKERS.map((b) => Math.abs(distance - b)));

// Mutable, read every frame by the scene; never triggers React renders.
export const ride = {
  target: 0, // distance the scroll position asks for
  distance: 0, // distance the bike is at (eases toward target)
  speed: 0, // units per second
  bell: 9, // seconds since the bell was rung (large = not ringing)
  braking: 0, // 0..1, the rider squeezing the brakes before a speed breaker
  bump: 0, // the bike's lift over a speed breaker, for the camera's jolt
  rain: 0, // 0..1, how hard it is raining where the bike is
  night: 0, // 0..1, how dark it is
  sound: false, // the visitor switched sound on
};
