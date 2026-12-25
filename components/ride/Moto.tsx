"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { ride, roadHeight, stopAt, STOPS } from "@/lib/ride";
import { curvature, frameAt, slope } from "@/lib/road";
import { horn, thud } from "./sound";

// A modern sport motorcycle and its rider, built from simple shapes (an original model).
// The bike faces -z, origin on the ground midway between the wheels. It follows the road's bends
// and hills, leans into turns, rides over speed breakers, and pops a wheelie with a honk when clicked.
// The rider tucks in at speed, wears a backpack, has a scarf that flutters, and waves at city signs.

const R = 0.33; // wheel radius
const FRONT_Z = -0.72, REAR_Z = 0.72;
const ORANGE = "#F88041";
const DARK = "#17151d";
const UP = new THREE.Vector3(0, 1, 0);
const tmp = new THREE.Vector3();

function place(mesh: THREE.Object3D | null, a: THREE.Vector3, b: THREE.Vector3) {
  if (!mesh) return;
  tmp.subVectors(b, a);
  const len = tmp.length();
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, tmp.divideScalar(len || 1));
  mesh.scale.set(1, len, 1);
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function Limb({ a, b, r, color }: { a: THREE.Vector3; b: THREE.Vector3; r: number; color: string }) {
  return (
    <mesh ref={(m) => place(m, a, b)}>
      <cylinderGeometry args={[r, r, 1, 10]} />
      <meshStandardMaterial color={color} roughness={0.6} metalness={0.15} />
    </mesh>
  );
}

function Wheel({ z, spin }: { z: number; spin: React.RefObject<THREE.Group | null> }) {
  return (
    <group position={[0, R, z]}>
      <group ref={spin}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[R - 0.075, 0.075, 12, 36]} />
          <meshStandardMaterial color="#0e0d12" roughness={0.95} />
        </mesh>
        {/* five-spoke alloy rim */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[R - 0.14, R - 0.14, 0.05, 24, 1, true]} />
          <meshStandardMaterial color={ORANGE} metalness={0.6} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        {[0, 1, 2, 3, 4].map((k) => (
          <mesh key={k} rotation={[(k * Math.PI * 2) / 5, 0, 0]} position={[0, 0, 0]}>
            <boxGeometry args={[0.03, R - 0.14, 0.035]} />
            <meshStandardMaterial color={ORANGE} metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
      </group>
      {/* brake disc (doesn't spin visibly) */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.06, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.012, 24]} />
        <meshStandardMaterial color="#b9b6c2" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, "rgba(0,0,0,0.75)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export default function Moto({ lane }: { lane: number }) {
  const root = useRef<THREE.Group>(null);
  const pitch = useRef<THREE.Group>(null);
  const wheelie = useRef<THREE.Group>(null);
  const roll = useRef<THREE.Group>(null);
  const rider = useRef<THREE.Group>(null);
  const rearSpin = useRef<THREE.Group>(null);
  const frontSpin = useRef<THREE.Group>(null);
  const brake = useRef<THREE.MeshStandardMaterial>(null);
  const waveArm = useRef<(THREE.Mesh | null)[]>([]);
  const scarf = useRef<(THREE.Mesh | null)[]>([]);
  const beam = useRef<THREE.SpotLight>(null);
  const beamTarget = useRef<THREE.Object3D>(null);
  const shadowTex = useMemo(shadowTexture, []);
  const state = useRef({ lean: 0, tuck: 0, wave: 0, hump: [false, false] });
  const frame = useMemo(() => ({ x: 0, y: 0, z: 0, heading: 0 }), []);
  const v = useMemo(() => ({ shoulder: V(0, 0, 0), hand: V(0, 0, 0), elbow: V(0, 0, 0) }), []);

  useEffect(() => {
    if (beam.current && beamTarget.current) beam.current.target = beamTarget.current;
    // the bike and rider cast real shadows (where the scene has them on)
    pitch.current?.traverse((o) => {
      if (o instanceof THREE.Mesh && o.visible && !(o.material as THREE.Material).transparent) o.castShadow = true;
    });
  }, []);

  useFrame((clock, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = clock.clock.elapsedTime;
    const d = ride.distance;
    const pace = Math.min(1, Math.abs(ride.speed) / 14);
    const st = state.current;
    ride.bell += dt;

    // follow the road
    frameAt(d, lane, frame);
    const yFront = roadHeight(d - FRONT_Z);
    const yRear = roadHeight(d - REAR_Z);
    ride.bump = (yFront + yRear) / 2;
    if (root.current) {
      root.current.position.set(frame.x, frame.y + ride.bump, frame.z);
      root.current.rotation.y = -frame.heading;
    }
    // nose up on climbs and over the hump
    if (pitch.current) pitch.current.rotation.x = Math.atan(slope(d)) + Math.atan2(yFront - yRear, REAR_Z - FRONT_Z);
    // lean into the bend: harder the faster you go
    st.lean = THREE.MathUtils.damp(st.lean, THREE.MathUtils.clamp(-curvature(d) * 30 * (0.25 + pace), -0.42, 0.42), 4, dt);
    if (roll.current) roll.current.rotation.z = st.lean;
    // wheelie when clicked: the front lifts, pivoting on the rear wheel
    const w = ride.bell < 1.1 ? Math.sin((ride.bell / 1.1) * Math.PI) : 0;
    if (wheelie.current) wheelie.current.rotation.x = w * 0.38;

    // wheels roll with the distance
    const spin = -d / R;
    if (rearSpin.current) rearSpin.current.rotation.x = spin;
    if (frontSpin.current) frontSpin.current.rotation.x = spin;

    // speed breaker thumps
    [yFront, yRear].forEach((y, k) => {
      const up = y > 0.03;
      if (up && !st.hump[k]) thud(Math.min(1, pace + 0.3));
      st.hump[k] = up;
    });
    if (brake.current) brake.current.emissiveIntensity = 0.6 + ride.braking * 5;

    // rider: tucks down at speed, wiggles a little on the bike
    st.tuck = THREE.MathUtils.damp(st.tuck, pace, 3, dt);
    if (rider.current) {
      rider.current.rotation.x = -st.tuck * 0.18;
      rider.current.position.y = -st.tuck * 0.06 + Math.sin(t * 9) * 0.004 * pace;
    }

    // wave at each city sign as you ride under it
    const near = STOPS.some((_, i) => d > stopAt(i) - 9 && d < stopAt(i) + 2);
    st.wave = THREE.MathUtils.damp(st.wave, near ? 1 : 0, 5, dt);
    v.shoulder.set(-0.17, 1.36, -0.18);
    v.hand.set(-0.24, 1.0, -0.5).lerp(V(-0.42, 1.78 + Math.sin(t * 9) * 0.06, -0.28 + Math.sin(t * 9) * 0.08), st.wave);
    v.elbow.lerpVectors(v.shoulder, v.hand, 0.5).add(V(-0.08 - st.wave * 0.1, -0.05 + st.wave * 0.1, 0));
    place(waveArm.current[0], v.shoulder, v.elbow);
    place(waveArm.current[1], v.elbow, v.hand);

    // scarf: a chain of strips trailing off the neck, longer and flappier at speed
    scarf.current.forEach((m, i) => {
      if (!m) return;
      const k = i + 1;
      const len = 0.09 + pace * 0.05;
      m.position.set(Math.sin(t * 14 - k * 0.9) * 0.025 * k * (0.3 + pace), 1.43 - k * (0.035 - pace * 0.03), -0.24 + k * len);
      m.rotation.set(0.25 - pace * 0.25, 0, Math.sin(t * 14 - k) * 0.4 * pace);
    });
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (ride.bell < 1.1) return;
    ride.bell = 0;
    horn();
  };

  return (
    <group ref={root}>
      {/* soft shadow on the road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[1.0, 2.3]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.8} />
      </mesh>
      <group ref={pitch}>
        <group position={[0, 0, REAR_Z]}>
          <group ref={wheelie}>
            <group position={[0, 0, -REAR_Z]}>
              <group
                ref={roll}
                onClick={click}
                onPointerOver={() => (document.body.style.cursor = "pointer")}
                onPointerOut={() => (document.body.style.cursor = "")}
              >
                {/* invisible box: easy to click */}
                <mesh position={[0, 0.9, 0]} visible={false}>
                  <boxGeometry args={[0.8, 1.9, 2.2]} />
                </mesh>
                <Wheel z={REAR_Z} spin={rearSpin} />
                <Wheel z={FRONT_Z} spin={frontSpin} />

                {/* forks and swingarm */}
                {[-1, 1].map((s) => (
                  <group key={s}>
                    <Limb a={V(s * 0.1, 0.98, -0.52)} b={V(s * 0.1, R, FRONT_Z)} r={0.03} color="#c9c4d4" />
                    <Limb a={V(s * 0.12, 0.45, 0.12)} b={V(s * 0.12, R, REAR_Z)} r={0.035} color={DARK} />
                  </group>
                ))}
                {/* engine block and belly pan */}
                <mesh position={[0, 0.52, -0.08]}>
                  <boxGeometry args={[0.36, 0.34, 0.6]} />
                  <meshStandardMaterial color="#2b2833" metalness={0.6} roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.36, -0.12]} rotation={[0.15, 0, 0]}>
                  <boxGeometry args={[0.3, 0.08, 0.7]} />
                  <meshStandardMaterial color={DARK} />
                </mesh>
                {/* tank */}
                <mesh position={[0, 0.9, -0.2]} rotation={[0.12, 0, 0]}>
                  <boxGeometry args={[0.4, 0.24, 0.55]} />
                  <meshStandardMaterial color={ORANGE} metalness={0.35} roughness={0.25} />
                </mesh>
                {/* front fairing, nose and windscreen */}
                <mesh position={[0, 0.86, -0.62]} rotation={[-0.5, 0, 0]}>
                  <boxGeometry args={[0.46, 0.42, 0.26]} />
                  <meshStandardMaterial color={ORANGE} metalness={0.35} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0.66, -0.66]} rotation={[0.2, 0, 0]}>
                  <boxGeometry args={[0.44, 0.26, 0.3]} />
                  <meshStandardMaterial color={DARK} metalness={0.3} roughness={0.5} />
                </mesh>
                <mesh position={[0, 1.08, -0.6]} rotation={[-0.9, 0, 0]}>
                  <planeGeometry args={[0.34, 0.26]} />
                  <meshStandardMaterial color="#9fb8ff" transparent opacity={0.35} metalness={0.9} roughness={0.05} side={THREE.DoubleSide} />
                </mesh>
                {/* side panels with a stripe */}
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.205, 0.7, -0.4]} rotation={[-0.3, 0, 0]}>
                    <boxGeometry args={[0.02, 0.12, 0.5]} />
                    <meshStandardMaterial color="#f4f1ec" />
                  </mesh>
                ))}
                {/* twin headlights */}
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.09, 0.82, -0.77]} rotation={[-0.5, 0, 0]}>
                    <boxGeometry args={[0.12, 0.05, 0.03]} />
                    <meshStandardMaterial color="#fff" emissive="#EAF2FF" emissiveIntensity={4} />
                  </mesh>
                ))}
                <spotLight ref={beam} position={[0, 0.85, -0.85]} angle={0.45} penumbra={0.5} intensity={45} distance={28} decay={1.2} color="#EAF2FF" />
                <object3D ref={beamTarget} position={[0, 0, -10]} />
                {/* seat, tail and brake light */}
                <mesh position={[0, 0.96, 0.24]}>
                  <boxGeometry args={[0.3, 0.08, 0.46]} />
                  <meshStandardMaterial color="#121016" roughness={0.9} />
                </mesh>
                <mesh position={[0, 1.02, 0.58]} rotation={[-0.35, 0, 0]}>
                  <boxGeometry args={[0.28, 0.14, 0.42]} />
                  <meshStandardMaterial color={ORANGE} metalness={0.35} roughness={0.25} />
                </mesh>
                <mesh position={[0, 1.1, 0.79]} rotation={[-0.35, 0, 0]}>
                  <boxGeometry args={[0.16, 0.04, 0.03]} />
                  <meshStandardMaterial ref={brake} color="#ff2a2a" emissive="#ff2a2a" emissiveIntensity={0.6} />
                </mesh>
                {/* exhaust */}
                <Limb a={V(0.17, 0.42, 0.1)} b={V(0.2, 0.66, 0.78)} r={0.055} color="#3a3742" />
                <mesh position={[0.2, 0.67, 0.8]} rotation={[Math.PI / 2 - 0.33, 0, 0]}>
                  <cylinderGeometry args={[0.04, 0.04, 0.02, 12]} />
                  <meshBasicMaterial color="#0a090c" />
                </mesh>
                {/* clip-on bars and mirrors */}
                <Limb a={V(-0.26, 1.0, -0.5)} b={V(0.26, 1.0, -0.5)} r={0.018} color={DARK} />
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.27, 1.13, -0.56]}>
                    <boxGeometry args={[0.1, 0.05, 0.02]} />
                    <meshStandardMaterial color={DARK} />
                  </mesh>
                ))}

                {/* ---------- rider ---------- */}
                <group ref={rider}>
                  {/* legs: hip → knee (against the tank) → foot peg */}
                  {[-1, 1].map((s) => (
                    <group key={s}>
                      <Limb a={V(s * 0.12, 1.04, 0.26)} b={V(s * 0.22, 0.86, -0.12)} r={0.07} color="#22202a" />
                      <Limb a={V(s * 0.22, 0.86, -0.12)} b={V(s * 0.18, 0.52, 0.3)} r={0.055} color="#22202a" />
                      <mesh position={[s * 0.18, 0.5, 0.26]}>
                        <boxGeometry args={[0.09, 0.08, 0.2]} />
                        <meshStandardMaterial color="#0e0d12" />
                      </mesh>
                    </group>
                  ))}
                  {/* torso, leaning over the tank */}
                  <Limb a={V(0, 1.06, 0.26)} b={V(0, 1.38, -0.18)} r={0.15} color="#2d2a37" />
                  <Limb a={V(-0.13, 1.33, -0.1)} b={V(0.13, 1.33, -0.1)} r={0.08} color="#2d2a37" />
                  {/* backpack */}
                  <mesh position={[0, 1.36, 0.06]} rotation={[-0.95, 0, 0]}>
                    <boxGeometry args={[0.24, 0.28, 0.12]} />
                    <meshStandardMaterial color="#3B7DD8" roughness={0.8} />
                  </mesh>
                  <mesh position={[0, 1.39, 0.1]} rotation={[-0.95, 0, 0]}>
                    <boxGeometry args={[0.18, 0.1, 0.04]} />
                    <meshStandardMaterial color="#2b5fa8" roughness={0.8} />
                  </mesh>
                  {/* full-face helmet with a dark visor */}
                  <mesh position={[0, 1.53, -0.32]}>
                    <sphereGeometry args={[0.16, 20, 16]} />
                    <meshStandardMaterial color="#f4f1ec" metalness={0.3} roughness={0.25} />
                  </mesh>
                  <mesh position={[0, 1.52, -0.36]} rotation={[0.1, 0, 0]}>
                    <sphereGeometry args={[0.162, 20, 12, -Math.PI * 0.85, Math.PI * 0.7, Math.PI * 0.32, Math.PI * 0.3]} />
                    <meshStandardMaterial color="#1a1530" metalness={0.9} roughness={0.08} />
                  </mesh>
                  <mesh position={[0, 1.6, -0.25]} rotation={[0.4, 0, 0]}>
                    <boxGeometry args={[0.04, 0.03, 0.2]} />
                    <meshStandardMaterial color={ORANGE} />
                  </mesh>
                  {/* right arm on the bar */}
                  <Limb a={V(0.17, 1.36, -0.18)} b={V(0.22, 1.12, -0.38)} r={0.05} color="#2d2a37" />
                  <Limb a={V(0.22, 1.12, -0.38)} b={V(0.24, 1.01, -0.5)} r={0.045} color="#2d2a37" />
                  {/* left arm: on the bar, or waving */}
                  {[0, 1].map((k) => (
                    <mesh key={k} ref={(m) => { waveArm.current[k] = m; }}>
                      <cylinderGeometry args={[k ? 0.045 : 0.05, k ? 0.045 : 0.05, 1, 10]} />
                      <meshStandardMaterial color="#2d2a37" roughness={0.6} />
                    </mesh>
                  ))}
                  {/* scarf */}
                  {[0, 1, 2, 3, 4, 5].map((k) => (
                    <mesh key={k} ref={(m) => { scarf.current[k] = m; }}>
                      <boxGeometry args={[0.12, 0.012, 0.11]} />
                      <meshStandardMaterial color="#E33F44" roughness={0.9} side={THREE.DoubleSide} />
                    </mesh>
                  ))}
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
