"use client";

import * as THREE from "three";
import { ROUTE_END, SPACING, STOPS, stopAt } from "@/lib/ride";
import { frameAt, slope, type Frame } from "@/lib/road";

// Shared by the ride's 3D world: sizes, deterministic randomness, and placing things along the road.

export const ROAD_W = 9;
export const LANE = 1.6; // the bike rides in the right-hand lane
export const ONCOMING = -2.0; // traffic comes the other way in the left lane
export const DRAW_FROM = -30;
export const DRAW_TO = ROUTE_END + 150; // road beyond the finish, so it never visibly ends

/** Deterministic random numbers, so the city looks the same on every visit. */
export function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Project billboards in the Work city: digital screens on gantries over the road. */
const WORK = STOPS.findIndex((st) => st.id === "work");
export const BILLBOARDS = [
  { s: stopAt(WORK) + 28, project: "/work/cardlink" },
  { s: stopAt(WORK) + 50, project: "/work/fintech" },
];

/** The stretch of road each city's buildings line, as [from, to] distances. */
export const CITY_ZONES = STOPS.map((_, i) => [stopAt(i) - 2, stopAt(i) + SPACING * 0.64] as const);
export const inCity = (s: number) => CITY_ZONES.some(([a, b]) => s >= a && s <= b);

const F: Frame = { x: 0, y: 0, z: 0, heading: 0 };
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, "YXZ");
const P = new THREE.Vector3(), S = new THREE.Vector3();

/** A transform matrix for something at distance s, `lateral` to the side, `up` above the road. */
export function along(s: number, lateral: number, up: number, scale: [number, number, number], tilt = false, turn = 0) {
  frameAt(s, lateral, F);
  E.set(tilt ? Math.atan(slope(s)) : 0, -F.heading + turn, 0);
  return M4.compose(P.set(F.x, F.y + up, F.z), Q.setFromEuler(E), S.set(...scale));
}

/** A group placed (and turned) at a point along the road. */
export function Along({ s, lateral = 0, children }: { s: number; lateral?: number; children: React.ReactNode }) {
  const f = frameAt(s, lateral, { x: 0, y: 0, z: 0, heading: 0 });
  return (
    <group position={[f.x, f.y, f.z]} rotation={[0, -f.heading, 0]}>
      {children}
    </group>
  );
}

/**
 * A strip that follows the road between two edges; each edge is [lateral, height above the road].
 * `colorAt` (optional) gives a vertex colour per distance.
 */
export function ribbon(
  from: number, to: number, step: number, a: [number, number], b: [number, number],
  colorAt?: (s: number, out: THREE.Color) => THREE.Color,
) {
  const n = Math.ceil((to - from) / step) + 1;
  const pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), col = colorAt ? new Float32Array(n * 6) : null;
  const idx: number[] = [];
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const s = from + i * step;
    frameAt(s, a[0], F);
    pos.set([F.x, F.y + a[1], F.z], i * 6);
    frameAt(s, b[0], F);
    pos.set([F.x, F.y + b[1], F.z], i * 6 + 3);
    uv.set([0, s, 1, s], i * 4);
    if (col && colorAt) {
      colorAt(s, c);
      col.set([c.r, c.g, c.b, c.r, c.g, c.b], i * 6);
    }
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  if (col) g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // keep normals pointing up (the strips are built in either winding)
  const nrm = g.getAttribute("normal") as THREE.BufferAttribute;
  if (a[1] === b[1]) for (let i = 0; i < nrm.count; i++) if (nrm.getY(i) < 0) nrm.setXYZ(i, -nrm.getX(i), -nrm.getY(i), -nrm.getZ(i));
  return g;
}

/** Shared lighting state the materials read every frame. */
export const world = {
  night: { value: 0 },
  sky: { value: new THREE.Color("#cfe4ff") },
};
