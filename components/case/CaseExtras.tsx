"use client";

import { useRef, useState } from "react";
import Image from "next/image";

/*
  Case-study pieces that help a hiring designer judge the work fast:
  - Glance: the problem, my role, what I delivered and where it landed, with a few hard numbers
  - Annotated: a screen with numbered hotspots that explain the design decisions
  - Compare: a before/after slider (e.g. wireframe → final UI)
  - Prototype: a Figma prototype, loaded only when the visitor asks for it
*/

export type GlanceRow = { label: string; text: string };
export type Stat = { value: string; label: string };

export function Glance({ rows, stats }: { rows: GlanceRow[]; stats: Stat[] }) {
  return (
    <section className="cs-glance" aria-label="At a glance" data-reveal>
      <div className="cs-glance-head">
        <p className="cs-eyebrow">At a glance</p>
        <p className="cs-glance-note">The short version, in 30 seconds.</p>
      </div>
      <dl className="cs-glance-rows">
        {rows.map((r) => (
          <div key={r.label}>
            <dt>{r.label}</dt>
            <dd>{r.text}</dd>
          </div>
        ))}
      </dl>
      <ul className="cs-glance-stats">
        {stats.map((s) => (
          <li key={s.label}>
            <b>{s.value}</b>
            <span>{s.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type Hotspot = { x: number; y: number; title: string; note: string };

export function Annotated({
  eyebrow, title, sub, src, alt, width, height, spots,
}: {
  eyebrow: string; title: string; sub?: string; src: string; alt: string; width: number; height: number; spots: Hotspot[];
}) {
  const [on, setOn] = useState(0);
  return (
    <section data-camera className="cs-block cs-annotated">
      <p className="cs-eyebrow">{eyebrow}</p>
      <h2 className="cs-h2">{title}</h2>
      {sub && <p className="cs-sub">{sub}</p>}
      <div className="cs-annot">
        <figure className="cs-annot-shot">
          <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 760px) 80vw, 340px" />
          {spots.map((s, i) => (
            <button
              key={i}
              type="button"
              className={`cs-spot ${on === i ? "is-on" : ""}`}
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
              onMouseEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
              onClick={() => setOn(i)}
              aria-label={`${i + 1}: ${s.title}`}
              aria-pressed={on === i}
            >
              {i + 1}
            </button>
          ))}
        </figure>
        <ol className="cs-annot-notes">
          {spots.map((s, i) => (
            <li key={i} className={on === i ? "is-on" : ""} onMouseEnter={() => setOn(i)} onClick={() => setOn(i)}>
              <span className="cs-annot-num" aria-hidden="true">{i + 1}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export type CompareData = {
  title: string; sub?: string;
  before: { src: string; alt: string; label: string };
  after: { src: string; alt: string; label: string };
  width: number; height: number;
};

export function Compare({ data }: { data: CompareData }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const drag = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <section data-camera className="cs-block cs-compare-block">
      <p className="cs-eyebrow">Before and after</p>
      <h2 className="cs-h2">{data.title}</h2>
      {data.sub && <p className="cs-sub">{data.sub}</p>}
      <div
        ref={box}
        className="cs-compare"
        style={{ aspectRatio: `${data.width} / ${data.height}`, ["--pos" as string]: `${pos}%` }}
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); drag(e.clientX); }}
        onPointerMove={(e) => { if (e.buttons) drag(e.clientX); }}
      >
        <Image src={data.after.src} alt={data.after.alt} fill sizes="(max-width: 760px) 90vw, 560px" />
        <div className="cs-compare-before">
          <Image src={data.before.src} alt={data.before.alt} fill sizes="(max-width: 760px) 90vw, 560px" />
        </div>
        <span className="cs-compare-tag is-before">{data.before.label}</span>
        <span className="cs-compare-tag is-after">{data.after.label}</span>
        <input
          type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)}
          className="cs-compare-range" aria-label={`Drag to compare ${data.before.label} and ${data.after.label}`}
        />
        <i className="cs-compare-handle" aria-hidden="true" />
      </div>
    </section>
  );
}

export function Prototype({ url, title }: { url: string; title: string }) {
  const [load, setLoad] = useState(false);
  return (
    <section data-camera className="cs-block cs-proto-block">
      <p className="cs-eyebrow">Try it yourself</p>
      <h2 className="cs-h2">{title}</h2>
      <div className="cs-proto">
        {load ? (
          <iframe
            src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`}
            title={`${title} (Figma prototype)`}
            allowFullScreen
          />
        ) : (
          <button type="button" className="cs-proto-start" onClick={() => setLoad(true)}>
            <span aria-hidden="true">▶</span>
            Load the interactive prototype
            <small>Opens the Figma prototype here. You can tap through it like the real app.</small>
          </button>
        )}
      </div>
      <a className="cs-proto-link" href={url} target="_blank" rel="noopener noreferrer">Open in Figma ↗</a>
    </section>
  );
}
