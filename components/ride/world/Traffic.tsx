"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ride, roadHeight } from "@/lib/ride";
import { frameAt, slope, type Frame } from "@/lib/road";
import { ONCOMING, rng } from "./place";

// Oncoming traffic in the left lane: a few cars drive toward the rider and are recycled far ahead
// once they've passed. Their headlights and tail lights come on as it gets dark.

const COUNT = 6;
const COLORS = ["#c0392b", "#f4f1ec", "#1f2a44", "#7f8c8d", "#e1b12c", "#2d6a4f"];

function Car({ color, lights }: { color: string; lights: { head: THREE.Material; tail: THREE.Material } }) {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[1.75, 0.6, 4.2]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 1.05, 0.2]} castShadow>
        <boxGeometry args={[1.55, 0.5, 2.2]} />
        <meshStandardMaterial color="#1b222c" roughness={0.15} metalness={0.7} />
      </mesh>
      {[-1, 1].map((sx) => [-1.3, 1.3].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * 0.82, 0.34, sz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.34, 0.34, 0.25, 12]} />
          <meshStandardMaterial color="#141317" roughness={0.9} />
        </mesh>
      )))}
      {/* the car faces -z: headlights at the front, tail lights at the back */}
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <mesh position={[sx * 0.6, 0.62, -2.11]} material={lights.head}>
            <boxGeometry args={[0.38, 0.14, 0.04]} />
          </mesh>
          <mesh position={[sx * 0.62, 0.66, 2.11]} material={lights.tail}>
            <boxGeometry args={[0.36, 0.12, 0.04]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Traffic() {
  const cars = useRef<(THREE.Group | null)[]>([]);
  const lights = useMemo(() => ({
    head: new THREE.MeshStandardMaterial({ color: "#fffbe8", emissive: "#fff3d0", emissiveIntensity: 0.3 }),
    tail: new THREE.MeshStandardMaterial({ color: "#7a1010", emissive: "#ff2020", emissiveIntensity: 0.4 }),
  }), []);
  const state = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: COUNT }, (_, i) => ({ s: 30 + i * 28 + r() * 10, v: 8 + r() * 4 }));
  }, []);
  const f = useMemo<Frame>(() => ({ x: 0, y: 0, z: 0, heading: 0 }), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const d = ride.distance;
    lights.head.emissiveIntensity = 0.3 + ride.night * 4;
    lights.tail.emissiveIntensity = 0.4 + ride.night * 2.5;
    state.forEach((c, i) => {
      c.s -= c.v * dt;
      // passed the rider (or left far behind after a jump back): send it round again far ahead
      if (c.s < d - 18 || c.s > d + 220) c.s = d + 110 + Math.random() * 90;
      const g = cars.current[i];
      if (!g) return;
      frameAt(c.s, ONCOMING, f);
      g.position.set(f.x, f.y + roadHeight(c.s), f.z);
      g.rotation.set(-Math.atan(slope(c.s)), -f.heading + Math.PI, 0, "YXZ");
    });
  });

  return (
    <group>
      {state.map((_, i) => (
        <group key={i} ref={(g) => { cars.current[i] = g; }}>
          <Car color={COLORS[i % COLORS.length]} lights={lights} />
        </group>
      ))}
    </group>
  );
}
