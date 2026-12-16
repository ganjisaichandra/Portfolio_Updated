"use client";

// The ride's sounds, synthesised with Web Audio (no audio files): an engine that revs with speed,
// wind that rises with speed, rain, the horn, and a thump over speed breakers.
// Everything is silent until the visitor switches sound on (browsers require a click first).

type Graph = {
  ctx: AudioContext;
  master: GainNode;
  engineA: OscillatorNode;
  engineB: OscillatorNode;
  engineFilter: BiquadFilterNode;
  engineGain: GainNode;
  windGain: GainNode;
  windFilter: BiquadFilterNode;
  rainGain: GainNode;
};

let g: Graph | null = null;

function noise(ctx: AudioContext) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  return src;
}

function build(): Graph {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0.7;
  master.connect(ctx.destination);

  // engine: two detuned saws, low-passed, with a slow throb
  const engineGain = ctx.createGain();
  engineGain.gain.value = 0;
  const engineFilter = ctx.createBiquadFilter();
  engineFilter.type = "lowpass";
  engineFilter.frequency.value = 400;
  engineFilter.Q.value = 4;
  const engineA = ctx.createOscillator();
  engineA.type = "sawtooth";
  const engineB = ctx.createOscillator();
  engineB.type = "square";
  const bGain = ctx.createGain();
  bGain.gain.value = 0.4;
  engineA.connect(engineFilter);
  engineB.connect(bGain).connect(engineFilter);
  engineFilter.connect(engineGain).connect(master);
  engineA.start();
  engineB.start();

  // wind and rain: filtered noise
  const windSrc = noise(ctx);
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = "bandpass";
  windFilter.frequency.value = 600;
  windFilter.Q.value = 0.6;
  const windGain = ctx.createGain();
  windGain.gain.value = 0;
  windSrc.connect(windFilter).connect(windGain).connect(master);
  windSrc.start();

  const rainSrc = noise(ctx);
  const rainFilter = ctx.createBiquadFilter();
  rainFilter.type = "highpass";
  rainFilter.frequency.value = 2500;
  const rainGain = ctx.createGain();
  rainGain.gain.value = 0;
  rainSrc.connect(rainFilter).connect(rainGain).connect(master);
  rainSrc.start();

  return { ctx, master, engineA, engineB, engineFilter, engineGain, windGain, windFilter, rainGain };
}

/** Switches sound on (must be called from a click). */
export async function soundOn() {
  g ??= build();
  await g.ctx.resume();
}

export async function soundOff() {
  await g?.ctx.suspend();
}

const live = () => !!g && g.ctx.state === "running";

/** Called every frame with the bike's pace (0 still … 1 fast) and the rain (0..1). */
export function updateSound(pace: number, rain: number) {
  if (!live()) return;
  const { ctx, engineA, engineB, engineFilter, engineGain, windGain, windFilter, rainGain } = g!;
  const t = ctx.currentTime;
  const rpm = 32 + pace * 95; // idle burble … high rev
  engineA.frequency.setTargetAtTime(rpm, t, 0.08);
  engineB.frequency.setTargetAtTime(rpm * 0.501, t, 0.08);
  engineFilter.frequency.setTargetAtTime(260 + pace * 1500, t, 0.08);
  engineGain.gain.setTargetAtTime(0.06 + pace * 0.1, t, 0.1);
  windGain.gain.setTargetAtTime(pace * pace * 0.22, t, 0.2);
  windFilter.frequency.setTargetAtTime(400 + pace * 900, t, 0.2);
  rainGain.gain.setTargetAtTime(rain * 0.12, t, 0.4);
}

/** Two short honks. */
export function horn() {
  if (!live()) return;
  const { ctx, master } = g!;
  const t0 = ctx.currentTime;
  [0, 0.22].forEach((offset) => {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t0 + offset);
    gain.gain.linearRampToValueAtTime(0.18, t0 + offset + 0.02);
    gain.gain.setValueAtTime(0.18, t0 + offset + 0.14);
    gain.gain.linearRampToValueAtTime(0, t0 + offset + 0.18);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2200;
    [415, 523].forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.value = f;
      osc.connect(filter);
      osc.start(t0 + offset);
      osc.stop(t0 + offset + 0.2);
    });
    filter.connect(gain).connect(master);
  });
}

/** A low thump: a wheel hitting a speed breaker. */
export function thud(strength = 1) {
  if (!live()) return;
  const { ctx, master } = g!;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(120, t0);
  osc.frequency.exponentialRampToValueAtTime(45, t0 + 0.18);
  gain.gain.setValueAtTime(0.4 * strength, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + 0.26);
}
