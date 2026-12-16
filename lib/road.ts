// The road's shape: gentle left/right bends and rolling hills.
// Everything in the ride is placed by distance along the road (s) and offset to the side of it
// (lateral, + = right); `frameAt` turns that into a world position and heading.

const STEP = 0.25; // sampling interval of the pre-computed centre line
const START = -40; // the road begins a little behind the start line
const END = 900;

/** Heading (radians, 0 = straight toward -z, + = turning right) at distance s. */
const heading = (s: number) => (s < 8 ? 0 : 0.3 * Math.sin((s - 8) / 50) + 0.12 * Math.sin((s - 8) / 27 + 1) - 0.12 * Math.sin(1));
/** Height of the road at distance s. Flat at the start, rolling hills after. */
export const hill = (s: number) => {
  const ramp = Math.min(1, Math.max(0, (s - 10) / 30)); // ease in, so the start line is level
  return ramp * (2.4 * Math.sin(s / 58) + 1.1 * Math.sin(s / 29 + 2) - 1.1 * Math.sin(2));
};

// integrate the heading into an x/z centre line
const N = Math.ceil((END - START) / STEP) + 1;
const XS = new Float32Array(N);
const ZS = new Float32Array(N);
{
  let x = 0, z = -START; // z = +40 at s = -40, so s = 0 sits at z = 0
  for (let i = 0; i < N; i++) {
    XS[i] = x; ZS[i] = z;
    const t = heading(START + i * STEP);
    x += Math.sin(t) * STEP;
    z -= Math.cos(t) * STEP;
  }
}

export type Frame = { x: number; y: number; z: number; heading: number };

/** World position of a point `lateral` units to the right of the centre line at distance s. */
export function frameAt(s: number, lateral = 0, out: Frame = { x: 0, y: 0, z: 0, heading: 0 }): Frame {
  const f = Math.min(N - 1.001, Math.max(0, (s - START) / STEP));
  const i = Math.floor(f), k = f - i;
  const h = heading(s);
  out.heading = h;
  out.x = XS[i] + (XS[i + 1] - XS[i]) * k + Math.cos(h) * lateral;
  out.z = ZS[i] + (ZS[i + 1] - ZS[i]) * k + Math.sin(h) * lateral;
  out.y = hill(s);
  return out;
}

/** How sharply the road turns at s (radians per unit; + = right). */
export const curvature = (s: number) => (heading(s + 0.5) - heading(s - 0.5));
/** Slope of the road at s (rise per unit). */
export const slope = (s: number) => (hill(s + 0.5) - hill(s - 0.5));

export const ROAD_START = START;
export const ROAD_END = END;
