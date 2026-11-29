// Pixel-wave "form / unform" effect.
//
// form(el):   a wave of coloured pixels spreads out from an origin across the element,
//             and the element is revealed behind the wave front by a growing circle clip.
// unform(el): the reverse — pixels sweep in from the far edge toward the origin and the
//             element dissolves away behind them (the "disappear" effect).
//
// All waves are drawn on one fixed, full-viewport canvas that never takes pointer events.
// Element rects are read every frame, so waves stay glued to elements while the page scrolls.

// the "ground" gradient: orange, rose, lavender and white flicker as the wave passes
const PALETTE: [number, number, number][] = [
  [255, 138, 61],
  [208, 115, 138],
  [183, 176, 240],
  [255, 255, 255],
];

const CELL = 12; // CSS px per pixel block
const DUR = 900; // ms for the wave front to cross the element
const LIFE = 460; // ms each pixel lives
const JITTER = 0.14; // share of DUR a pixel's start can wander, so the front looks organic

type Wave = {
  el: HTMLElement;
  unmake: boolean;
  ox: number; // origin, 0..1 of the element's width / height
  oy: number;
  start: number;
  cols: number;
  rows: number;
  tone: Float32Array; // per-pixel random 0..1
  off: HTMLCanvasElement;
  octx: CanvasRenderingContext2D;
  img: ImageData;
  radius: number;
  done?: () => void;
};

export type PixelWave = ReturnType<typeof createPixelWave>;

export function createPixelWave(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const waves: Wave[] = [];
  let raf = 0;
  let dpr = 1;

  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  };
  size();
  window.addEventListener("resize", size);

  const setClip = (w: Wave, r: number, rect: DOMRect) => {
    w.el.style.clipPath = `circle(${Math.max(0, r).toFixed(1)}px at ${(w.ox * rect.width).toFixed(1)}px ${(w.oy * rect.height).toFixed(1)}px)`;
  };

  const frame = (now: number) => {
    raf = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const vh = window.innerHeight;

    for (let k = waves.length - 1; k >= 0; k--) {
      const w = waves[k];
      const t = now - w.start;
      const rect = w.el.getBoundingClientRect();
      const W = rect.width, H = rect.height;
      const px = w.ox * W, py = w.oy * H;
      const far = Math.max(Math.hypot(px, py), Math.hypot(W - px, py), Math.hypot(px, H - py), Math.hypot(W - px, H - py)) || 1;

      // the element is revealed (or hidden) half-way through the life of the pixels at the front
      const r = w.unmake ? (1 - (t - 0.3 * LIFE) / DUR) * far : ((t - 0.5 * LIFE) / DUR) * far;

      if (t > DUR * (1 + JITTER) + LIFE) {
        w.el.style.clipPath = w.unmake ? "circle(0px at 0px 0px)" : "";
        waves.splice(k, 1);
        w.done?.();
        continue;
      }
      setClip(w, r, rect);
      if (rect.bottom < 0 || rect.top > vh) continue; // off screen: advance, don't draw

      const data = w.img.data;
      const cw = W / w.cols, ch = H / w.rows;
      for (let y = 0, i = 0; y < w.rows; y++) {
        for (let x = 0; x < w.cols; x++, i++) {
          const d = Math.hypot((x + 0.5) * cw - px, (y + 0.5) * ch - py) / far;
          const s = (w.unmake ? 1 - d : d) * DUR + w.tone[i] * JITTER * DUR;
          const local = t - s;
          const o = i * 4;
          if (local < 0 || local > LIFE) { data[o + 3] = 0; continue; }
          const p = local / LIFE;
          // forming pixels run dark → light, dissolving ones light → dark
          const ci = Math.min(PALETTE.length - 1, Math.floor((w.unmake ? 1 - p : p) * PALETTE.length + (w.tone[i] - 0.5) * 1.4));
          const c = PALETTE[Math.max(0, ci)];
          data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2];
          data[o + 3] = p < 0.6 ? 255 : Math.round(255 * (1 - (p - 0.6) / 0.4));
        }
      }
      w.octx.putImageData(w.img, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rect.left, rect.top, W, H, Math.min(w.radius, W / 2, H / 2));
      ctx.clip();
      ctx.drawImage(w.off, rect.left, rect.top, W, H);
      ctx.restore();
    }
    if (waves.length) raf = requestAnimationFrame(frame);
  };

  const cancel = (el: HTMLElement) => {
    for (let k = waves.length - 1; k >= 0; k--) if (waves[k].el === el) waves.splice(k, 1);
  };

  const run = (el: HTMLElement, unmake: boolean, origin: { x: number; y: number }) =>
    new Promise<void>((resolve) => {
      cancel(el);
      const rect = el.getBoundingClientRect();
      const cols = Math.max(1, Math.ceil(rect.width / CELL));
      const rows = Math.max(1, Math.ceil(rect.height / CELL));
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d")!;
      const tone = new Float32Array(cols * rows);
      for (let i = 0; i < tone.length; i++) tone[i] = Math.random();
      waves.push({
        el, unmake, ox: origin.x, oy: origin.y, start: performance.now(),
        cols, rows, tone, off, octx, img: octx.createImageData(cols, rows),
        radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
        done: resolve,
      });
      if (!raf) raf = requestAnimationFrame(frame);
    });

  return {
    form: (el: HTMLElement, origin = { x: 0, y: 0 }) => run(el, false, origin),
    unform: (el: HTMLElement, origin = { x: 1, y: 1 }) => run(el, true, origin),
    hide: (el: HTMLElement) => { cancel(el); el.style.clipPath = "circle(0px at 0px 0px)"; },
    show: (el: HTMLElement) => { cancel(el); el.style.clipPath = ""; },
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      waves.forEach((w) => (w.el.style.clipPath = ""));
      waves.length = 0;
      window.removeEventListener("resize", size);
    },
  };
}

// ------------------------------------------------------------------------------------------
// Full-screen pixel wipe (indigo-black with an orange front), used between screens and pages.
// Pixels sweep across the viewport from an edge — each flashes white, then sets to blue —
// until the screen is covered. `onCovered` runs (the page jumps underneath), then the blue
// pixels clear in the same direction, each flashing white on its way out.
// If `onCovered` returns a promise, the screen stays covered until it resolves.
// ------------------------------------------------------------------------------------------
export function screenWipe(canvas: HTMLCanvasElement, fromBottom: boolean, onCovered: () => void | Promise<void>) {
  return new Promise<void>((resolve) => {
    const ctx = canvas.getContext("2d")!;
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const cell = W < 760 ? 18 : 26;
    const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
    const off = document.createElement("canvas");
    off.width = cols; off.height = rows;
    const octx = off.getContext("2d")!;
    const img = octx.createImageData(cols, rows);
    const data = img.data;

    const SWEEP = 430, JIT = 150, FLASH = 110, HOLD = 70;
    const ox = (0.2 + Math.random() * 0.6) * cols, oy = fromBottom ? rows : 0;
    const far = Math.max(Math.hypot(ox, rows), Math.hypot(cols - ox, rows));
    const delay = new Float32Array(cols * rows);
    const tone = new Float32Array(cols * rows);
    for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) {
      tone[i] = Math.random();
      delay[i] = (Math.hypot(x + 0.5 - ox, y + 0.5 - oy) / far) * SWEEP + tone[i] * JIT;
    }
    const PHASE = SWEEP + JIT + FLASH;

    let covering = true, t0 = performance.now();
    const paint = (lt: number, i: number, o: number) => {
      // before the front: cover → clear, reveal → blue; in the front: white flash; after: cover → blue, reveal → clear
      const white = lt >= 0 && lt < FLASH && tone[i] < 0.86;
      const on = covering ? lt >= 0 : lt < FLASH;
      // warm orange flash at the front, deep indigo-black behind it
      data[o] = white ? 255 : 14; data[o + 1] = white ? 138 : 11; data[o + 2] = white ? 61 : 26;
      data[o + 3] = on ? 255 : 0;
    };
    const frame = (now: number) => {
      const t = now - t0;
      for (let i = 0, o = 0; i < delay.length; i++, o += 4) paint(t - delay[i], i, o);
      octx.putImageData(img, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(off, 0, 0, cols * cell, rows * cell);
      if (covering && t > PHASE) {
        // fully covered now: swap what's underneath (may be async, e.g. a page load), then clear
        covering = false;
        Promise.resolve(onCovered()).then(() => {
          t0 = performance.now() + HOLD;
          requestAnimationFrame(frame);
        });
        return;
      } else if (!covering && t > PHASE) {
        ctx.clearRect(0, 0, W, H);
        resolve();
        return;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
