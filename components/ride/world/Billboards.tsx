"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { navigate } from "@/lib/navigate";
import { projects } from "@/lib/data";
import { ride } from "@/lib/ride";
import { Along, BILLBOARDS } from "./place";

/*
  Giant billboards in the Work city, one per case study, showing the project's real screens.
  Each face is drawn once onto a canvas (title, kicker and three phone screens), lit from below
  at night, and clicking it opens the case study.
*/

const FONT = "/fonts/PlusJakartaSans-Medium.woff";
const W = 1600, H = 800;
const SCREENS: Record<string, { files: string[]; tint: string; accent: string }> = {
  "/work/cardlink": { files: ["/images/cardlink/home.png", "/images/cardlink/share.png", "/images/cardlink/contact-detail.png"], tint: "#2a1608", accent: "#FF8A3D" },
  "/work/fintech": { files: ["/images/fintech/mutual-funds.jpg", "/images/fintech/quick-menu.jpg", "/images/fintech/set-alert.jpg"], tint: "#0b1830", accent: "#3B7DD8" },
};

const load = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Draws one billboard face: brand colours, the project's name and three of its screens. */
async function drawFace(href: string) {
  const p = projects.find((q) => q.href === href)!;
  const look = SCREENS[href];
  const imgs = await Promise.all(look.files.map(load));
  await document.fonts?.ready;
  const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";

  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, look.tint);
  bg.addColorStop(1, "#07060B");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * 0.72, H * 0.55, 40, W * 0.72, H * 0.55, 620);
  glow.addColorStop(0, look.accent + "66");
  glow.addColorStop(1, "transparent");
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // three phones, the middle one raised
  const pw = 250, ph = pw * 2.16;
  [[870, 190], [1110, 120], [1350, 190]].forEach(([x, y], i) => {
    g.save();
    g.shadowColor = "rgba(0,0,0,0.6)";
    g.shadowBlur = 40;
    g.shadowOffsetY = 20;
    roundRect(g, x - pw / 2 - 8, y - 8, pw + 16, ph + 16, 34);
    g.fillStyle = "#f4f4f4";
    g.fill();
    g.restore();
    g.save();
    roundRect(g, x - pw / 2, y, pw, ph, 28);
    g.clip();
    const img = imgs[i];
    const scale = pw / img.width;
    g.drawImage(img, x - pw / 2, y, pw, img.height * scale);
    g.restore();
  });

  // words
  g.fillStyle = look.accent;
  g.font = `600 30px ${font}`;
  g.fillText(p.kicker.toUpperCase(), 80, 170);
  g.fillStyle = "#ffffff";
  const words = p.title.split(" ");
  const lines: string[] = [];
  let line = "";
  g.font = `600 104px ${font}`;
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (g.measureText(t).width > 640 && line) { lines.push(line); line = w; } else line = t;
  }
  lines.push(line);
  lines.forEach((l, i) => g.fillText(l, 76, 290 + i * 108));
  g.fillStyle = "rgba(255,255,255,0.72)";
  g.font = `400 32px ${font}`;
  const y0 = 290 + lines.length * 108 + 10;
  p.tags.slice(0, 3).forEach((t, i) => g.fillText(`•  ${t}`, 82, y0 + i * 46));
  // the call to action
  roundRect(g, 80, H - 150, 420, 84, 42);
  g.fillStyle = look.accent;
  g.fill();
  g.fillStyle = "#0B0912";
  g.font = `600 34px ${font}`;
  g.fillText("Open case study  →", 118, H - 96);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function Billboard({ s, href }: { s: number; href: string }) {
  const router = useRouter();
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [hover, setHover] = useState(false);
  const face = useRef<THREE.MeshBasicMaterial>(null);
  const lamp = useRef<THREE.SpotLight>(null);
  const lampTarget = useMemo(() => new THREE.Object3D(), []);
  const accent = SCREENS[href].accent;

  useEffect(() => {
    let alive = true;
    let made: THREE.Texture | null = null;
    drawFace(href).then((t) => { made = t; if (alive) setTex(t); }).catch(() => {});
    return () => { alive = false; made?.dispose(); };
  }, [href]);

  useEffect(() => {
    if (lamp.current) lamp.current.target = lampTarget;
  }, [lampTarget]);

  // a billboard is bright by day and glows at night; it lifts a little when you point at it
  useFrame(() => {
    if (face.current) face.current.color.setScalar((0.82 + ride.night * 0.25) * (hover ? 1.12 : 1));
    if (lamp.current) lamp.current.intensity = ride.night * 40;
  });

  const open = () => {
    document.body.style.cursor = "";
    if (href.startsWith("/")) navigate(router, href);
    else window.open(href, "_blank", "noopener");
  };

  // a digital screen on a gantry over the road, facing the oncoming rider
  return (
    <Along s={s}>
      {[-6.2, 6.2].map((x) => (
        <mesh key={x} position={[x, 4.7, -0.3]} castShadow>
          <boxGeometry args={[0.36, 9.4, 0.36]} />
          <meshStandardMaterial color="#3a3644" metalness={0.6} roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 9.3, -0.3]} castShadow>
        <boxGeometry args={[12.8, 0.3, 0.3]} />
        <meshStandardMaterial color="#3a3644" metalness={0.6} roughness={0.45} />
      </mesh>
      <mesh position={[0, 8.6, -0.14]} castShadow>
        <boxGeometry args={[11.4, 5.9, 0.24]} />
        <meshStandardMaterial color="#14111c" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh
        position={[0, 8.6, 0]}
        onClick={(e) => { e.stopPropagation(); open(); }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }}
      >
        <planeGeometry args={[11, 5.5]} />
        {tex ? <meshBasicMaterial ref={face} map={tex} toneMapped={false} /> : <meshBasicMaterial color="#14111e" />}
      </mesh>
      {/* the screen's glow on the road at night */}
      <spotLight ref={lamp} position={[0, 6, 1.5]} angle={0.8} penumbra={1} distance={16} decay={1.2} color={accent} intensity={0} />
      <primitive object={lampTarget} position={[0, 0, 6]} />
      <mesh position={[0, 5.55, 0.05]}>
        <boxGeometry args={[4.6, 0.56, 0.1]} />
        <meshStandardMaterial color={hover ? accent : "#14111c"} emissive={accent} emissiveIntensity={hover ? 0.9 : 0.25} />
      </mesh>
      <Text font={FONT} position={[0, 5.55, 0.12]} fontSize={0.3} color="#ffffff" anchorX="center" anchorY="middle">
        {hover ? "Open the case study  →" : "Case study  ·  click the screen"}
      </Text>
    </Along>
  );
}

export default function Billboards() {
  return (
    <>
      {BILLBOARDS.map((b) => <Billboard key={b.project} s={b.s} href={b.project} />)}
    </>
  );
}
