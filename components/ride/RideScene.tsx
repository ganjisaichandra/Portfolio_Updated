"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import Moto from "./Moto";
import { updateSound } from "./sound";
import City from "./world/City";
import Sky from "./world/Sky";
import Traffic from "./world/Traffic";
import Billboards from "./world/Billboards";
import { Along, DRAW_FROM, DRAW_TO, LANE, ROAD_W, along, inCity, ribbon, rng } from "./world/place";
import {
  BREAKERS, BREAKER_DEPTH, BREAKER_HEIGHT, RAIN_FROM, RAIN_TO, ROUTE_END, STOPS,
  stopAt, stopIndexAt, toBreaker, ride,
} from "@/lib/ride";
import { frameAt, hill, slope, type Frame } from "@/lib/road";

const FONT = "/fonts/PlusJakartaSans-Medium.woff";

// ---------- road ----------
function Road() {
  const dashes = useRef<THREE.InstancedMesh>(null);
  const asphalt = useRef<THREE.MeshStandardMaterial>(null);
  const count = Math.ceil((DRAW_TO - DRAW_FROM) / 6);
  const geo = useMemo(() => {
    const h = ROAD_W / 2;
    // grass in the countryside, paving in town (blended over a few units at each edge)
    const grass = new THREE.Color("#5f7f45"), paving = new THREE.Color("#8f8a83");
    const groundAt = (s: number, out: THREE.Color) => {
      let k = 0;
      for (let o = -3; o <= 3; o++) k += inCity(s + o) ? 1 / 7 : 0;
      return out.copy(grass).lerp(paving, k);
    };
    return {
      ground: [ribbon(DRAW_FROM - 30, DRAW_TO + 30, 1, [-110, -0.03], [-h - 2, -0.03], groundAt), ribbon(DRAW_FROM - 30, DRAW_TO + 30, 1, [h + 2, -0.03], [110, -0.03], groundAt)],
      road: ribbon(DRAW_FROM, DRAW_TO, 1, [-h, 0], [h, 0]),
      lines: [-1, 1].map((sd) => ribbon(DRAW_FROM, DRAW_TO, 1, [sd * (h - 0.42), 0.012], [sd * (h - 0.28), 0.012])),
      walks: [ribbon(DRAW_FROM, DRAW_TO, 1, [-h - 2, 0.16], [-h, 0.16]), ribbon(DRAW_FROM, DRAW_TO, 1, [h, 0.16], [h + 2, 0.16])],
      curbs: [ribbon(DRAW_FROM, DRAW_TO, 1, [-h, 0.16], [-h, 0]), ribbon(DRAW_FROM, DRAW_TO, 1, [h, 0], [h, 0.16])],
    };
  }, []);
  useLayoutEffect(() => {
    for (let i = 0; i < count; i++) dashes.current!.setMatrixAt(i, along(DRAW_FROM + i * 6, 0, 0.014, [1, 1, 1], true));
    dashes.current!.instanceMatrix.needsUpdate = true;
  }, [count]);
  // the road darkens and shines when it's wet
  useFrame(() => {
    if (!asphalt.current) return;
    asphalt.current.roughness = 0.9 - ride.rain * 0.5;
    asphalt.current.color.set("#4b4b52").multiplyScalar(1 - ride.rain * 0.35);
  });
  return (
    <group>
      {geo.ground.map((g, i) => (
        <mesh key={i} geometry={g} receiveShadow>
          <meshStandardMaterial vertexColors roughness={1} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh geometry={geo.road} receiveShadow>
        <meshStandardMaterial ref={asphalt} color="#4b4b52" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {geo.lines.map((g, i) => (
        <mesh key={i} geometry={g} receiveShadow>
          <meshStandardMaterial color="#efefe9" roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {geo.walks.map((g, i) => (
        <mesh key={i} geometry={g} receiveShadow>
          <meshStandardMaterial color="#a8a197" roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {geo.curbs.map((g, i) => (
        <mesh key={i} geometry={g} receiveShadow>
          <meshStandardMaterial color="#cfc9be" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <instancedMesh ref={dashes} args={[undefined, undefined, count]} receiveShadow>
        <boxGeometry args={[0.16, 0.01, 2.6]} />
        <meshStandardMaterial color="#f2efe6" roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

// ---------- the overhead sign at each city ----------
function Sign({ index }: { index: number }) {
  const stop = STOPS[index];
  const size = Math.min(0.95, 8.4 / (stop.city.length * 0.56));
  const last = index === STOPS.length - 1;
  return (
    <Along s={stopAt(index)}>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 5.3, 3.1, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 6.2, 10]} />
          <meshStandardMaterial color="#4a4458" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 5.6, 0]}>
        <boxGeometry args={[10.4, 0.12, 0.12]} />
        <meshStandardMaterial color="#4a4458" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 5.6, 0.1]}>
        <boxGeometry args={[9.2, 2.5, 0.18]} />
        <meshStandardMaterial color={stop.color} emissive={stop.color} emissiveIntensity={0.35} roughness={0.5} />
      </mesh>
      <Text font={FONT} position={[0, 5.95, 0.21]} fontSize={size} color="#ffffff" anchorX="center" anchorY="middle" letterSpacing={-0.02}>
        {stop.city}
      </Text>
      <Text font={FONT} position={[0, 5.0, 0.21]} fontSize={0.34} color="#ffffff" fillOpacity={0.85} anchorX="center" anchorY="middle">
        {`${String(index).padStart(2, "0")}  |  ${stop.sub}`}
      </Text>
      <pointLight position={[0, 4, 2]} color={stop.color} intensity={18} distance={16} decay={1.6} />
      {last && <FinishLine />}
    </Along>
  );
}

function FinishLine() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 32;
    const g = c.getContext("2d")!;
    for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) {
      g.fillStyle = (x + y) % 2 ? "#111" : "#f4f1ec";
      g.fillRect(x * 16, y * 16, 16, 16);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
      <planeGeometry args={[ROAD_W, 1.1]} />
      <meshBasicMaterial map={tex} />
    </mesh>
  );
}

// ---------- speed breakers ----------
function stripes() {
  const c = document.createElement("canvas");
  c.width = 16; c.height = 256;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? "#141218" : "#F5C518";
    g.fillRect(0, i * 16, 16, 16);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function WarningSign({ side }: { side: number }) {
  return (
    <group position={[side * (ROAD_W / 2 + 1.1), 0.16, 0]} scale={0.8}>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 2.2, 6]} />
        <meshStandardMaterial color="#8c8698" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.45, 0.04]}>
        <circleGeometry args={[0.62, 3, Math.PI / 2]} />
        <meshStandardMaterial color="#d42a2a" emissive="#d42a2a" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 2.43, 0.05]}>
        <circleGeometry args={[0.46, 3, Math.PI / 2]} />
        <meshStandardMaterial color="#fff6e8" emissive="#fff6e8" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 2.3, 0.06]}>
        <circleGeometry args={[0.13, 16, 0, Math.PI]} />
        <meshBasicMaterial color="#141218" />
      </mesh>
    </group>
  );
}

function SpeedBreakers() {
  const tex = useMemo(stripes, []);
  return (
    <group>
      {BREAKERS.map((b) => (
        <group key={b}>
          <Along s={b}>
            <mesh rotation={[0, 0, Math.PI / 2]} scale={[BREAKER_HEIGHT / (BREAKER_DEPTH / 2), 1, 1]}>
              <cylinderGeometry args={[BREAKER_DEPTH / 2, BREAKER_DEPTH / 2, ROAD_W - 0.2, 24, 1, false, 0, Math.PI]} />
              <meshStandardMaterial map={tex} roughness={0.7} />
            </mesh>
          </Along>
          <Along s={b - 7} lateral={LANE}>
            <group rotation={[-Math.PI / 2 + Math.atan(slope(b - 7)), 0, 0]} position={[0, 0.03, 0]}>
              <Text font={FONT} fontSize={1.1} color="#F5C518" fillOpacity={0.85} anchorX="center" anchorY="middle" scale={[1, 1.8, 1]}>
                SLOW
              </Text>
            </group>
          </Along>
          <Along s={b - 12}>
            <WarningSign side={1} />
            <WarningSign side={-1} />
          </Along>
        </group>
      ))}
    </group>
  );
}

// ---------- rain (falls around the rider while in the rain zone) ----------
const DROPS = 700;
function Rain() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const drops = useMemo(() => {
    const r = rng(3);
    return Array.from({ length: DROPS }, () => ({ x: (r() - 0.5) * 30, y: r() * 14, z: (r() - 0.5) * 40, v: 18 + r() * 8 }));
  }, []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const f = useMemo<Frame>(() => ({ x: 0, y: 0, z: 0, heading: 0 }), []);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = mesh.current!;
    g.visible = ride.rain > 0.01;
    if (!g.visible) return;
    if (mat.current) mat.current.opacity = 0.35 * ride.rain;
    frameAt(ride.distance + 6, 0, f);
    drops.forEach((dp, i) => {
      dp.y -= dp.v * dt;
      if (dp.y < 0) dp.y += 14;
      g.setMatrixAt(i, m.makeTranslation(f.x + dp.x, f.y + dp.y, f.z + dp.z));
    });
    g.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, DROPS]} frustumCulled={false}>
      <boxGeometry args={[0.015, 0.5, 0.015]} />
      <meshBasicMaterial ref={mat} color="#c8d4ff" transparent opacity={0.35} depthWrite={false} />
    </instancedMesh>
  );
}

// ---------- road spray / dust behind the rear wheel ----------
const DUST = 60;
function Dust() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const parts = useMemo(() => Array.from({ length: DUST }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), age: 9, life: 1 })), []);
  const next = useRef(0);
  const carry = useRef(0);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const f = useMemo<Frame>(() => ({ x: 0, y: 0, z: 0, heading: 0 }), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const pace = Math.min(1, Math.abs(ride.speed) / 14);
    carry.current += pace * pace * (60 + ride.rain * 80) * dt;
    while (carry.current >= 1) {
      carry.current -= 1;
      const pt = parts[next.current++ % DUST];
      frameAt(ride.distance - 0.8, LANE + (Math.random() - 0.5) * 0.25, f);
      pt.p.set(f.x, f.y + 0.05, f.z);
      pt.v.set((Math.random() - 0.5) * 0.5, 0.2 + Math.random() * 0.35, 0);
      pt.age = 0;
      pt.life = 0.6 + Math.random() * 0.6;
    }
    parts.forEach((pt, i) => {
      pt.age += dt;
      const k = pt.age / pt.life;
      if (k < 1) pt.p.addScaledVector(pt.v, dt);
      const size = k < 1 ? 0.02 + k * 0.06 : 0;
      mesh.current!.setMatrixAt(i, m.compose(pt.p, q, s.setScalar(size * (1 - k * 0.6) + 1e-4)));
    });
    mesh.current!.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, DUST]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 5]} />
      <meshBasicMaterial color="#b8a89c" transparent opacity={0.18} depthWrite={false} />
    </instancedMesh>
  );
}

// ---------- scroll → bike, the chase camera, and sound ----------
function Rig({ section, onStop }: { section: React.RefObject<HTMLElement | null>; onStop: (i: number) => void }) {
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const want = useMemo(() => new THREE.Vector3(), []);
  const f = useMemo<Frame>(() => ({ x: 0, y: 0, z: 0, heading: 0 }), []);
  const last = useRef(-2);
  const framed = useRef("");

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const el = section.current;
    if (el) {
      const r = el.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      ride.target = THREE.MathUtils.clamp(-r.top / total, 0, 1) * ROUTE_END;
    }
    const prev = ride.distance;
    const ahead = ride.target > ride.distance && toBreaker(ride.distance + 2) < 5;
    ride.braking = THREE.MathUtils.damp(ride.braking, ahead ? 1 : 0, 8, dt);
    ride.distance = THREE.MathUtils.damp(prev, ride.target, 2.6 * (1 - ride.braking * 0.65), dt);
    if (Math.abs(ride.distance - ride.target) < 0.001) ride.distance = ride.target;
    ride.speed = THREE.MathUtils.damp(ride.speed, (ride.distance - prev) / Math.max(dt, 1e-4), 6, dt);
    const d = ride.distance;

    // rain fades in and out at the edges of its stretch
    const inRain = Math.min(THREE.MathUtils.smoothstep(d, RAIN_FROM, RAIN_FROM + 12), 1 - THREE.MathUtils.smoothstep(d, RAIN_TO - 12, RAIN_TO));
    ride.rain = THREE.MathUtils.damp(ride.rain, inRain, 3, dt);
    updateSound(Math.min(1, Math.abs(ride.speed) / 14), ride.rain);

    const i = stopIndexAt(d);
    if (i !== last.current) { last.current = i; onStop(i); }

    // chase camera: behind and a little right of the bike, following the road's bends and hills.
    // The picture's centre is shifted (a view offset) so the road sits left of the cards on wide
    // screens, and above the cards on narrow ones (they run along the bottom there).
    const narrow = size.width < 760;
    const key = `${size.width}x${size.height}`;
    if (framed.current !== key && camera instanceof THREE.PerspectiveCamera) {
      framed.current = key;
      camera.fov = narrow ? 60 : 52;
      camera.setViewOffset(size.width, size.height, narrow ? 0 : size.width * 0.14, narrow ? size.height * 0.16 : 0, size.width, size.height);
    }
    frameAt(d - (narrow ? 8.2 : 7.2), LANE + (narrow ? 1.2 : 2.3), f);
    want.set(f.x, Math.max(f.y, hill(d)) + (narrow ? 3.1 : 2.6), f.z);
    camera.position.lerp(want, 1 - Math.exp(-dt * 5));
    camera.position.y += ride.bump * 0.5;
    frameAt(d + 22, LANE - 0.3, f);
    look.set(f.x, f.y + 1.0, f.z);
    camera.lookAt(look);
  });
  return null;
}

export default function RideScene({ section, onStop }: { section: React.RefObject<HTMLElement | null>; onStop: (i: number) => void }) {
  // real-time shadows on larger screens only; phones keep the soft blob under the bike
  const [shadows] = useState(() => typeof window !== "undefined" && window.innerWidth >= 760);
  return (
    <Canvas
      className="ride-canvas"
      dpr={[1, 1.75]}
      shadows={shadows ? "soft" : false}
      camera={{ fov: 52, near: 0.1, far: 400, position: [LANE + 2.3, 2.6, 7.2] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <Sky shadows={shadows} />
      <Road />
      <City />
      <Traffic />
      {STOPS.map((_, i) => <Sign key={i} index={i} />)}
      <Billboards />
      <SpeedBreakers />
      <Moto lane={LANE} />
      <Dust />
      <Rain />
      <Rig section={section} onStop={onStop} />
    </Canvas>
  );
}
