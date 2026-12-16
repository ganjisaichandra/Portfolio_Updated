"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import { DAY_KEYS, ROUTE_END, ride } from "@/lib/ride";
import { frameAt, type Frame } from "@/lib/road";
import { LANE, world } from "./place";

/*
  Time of day along the route, from morning to night: a gradient sky with a sun disc and drifting
  clouds, stars after dark, fog matched to the horizon, and a sun that moves across the sky and
  casts shadows around the rider (desktop). Rain greys everything down.
*/

const VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const FRAG = /* glsl */ `
  uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunColor;
  uniform float day; uniform float time; uniform float rain;
  varying vec3 vDir;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
  void main() {
    vec3 d = normalize(vDir);
    float h = clamp(d.y * 1.6 + 0.05, 0.0, 1.0);
    vec3 col = mix(horizon, top, pow(h, 0.7));
    // sun: a bright disc and a soft glow (only while it's up)
    float sd = max(dot(d, normalize(sunDir)), 0.0);
    float up = smoothstep(-0.08, 0.02, sunDir.y);
    col += sunColor * (pow(sd, 1400.0) * 4.0 + pow(sd, 10.0) * 0.28) * up;
    // clouds, drifting slowly
    if (d.y > 0.0) {
      vec2 uv = d.xz / (d.y + 0.12) * 0.9 + vec2(time * 0.006, time * 0.002);
      float n = fbm(uv * 1.6);
      float c = smoothstep(0.5 - rain * 0.2, 0.85, n) * smoothstep(0.0, 0.22, d.y);
      vec3 lit = mix(horizon * 0.6 + sunColor * 0.25, vec3(1.0), 0.55 * day);
      col = mix(col, lit, c * (0.18 + 0.62 * day + rain * 0.3));
    }
    gl_FragColor = vec4(col, 1.0);
  }`;

const ck = (c: string) => new THREE.Color(c);
const KEYS = DAY_KEYS.map(([p, top, horizon, sun, strength, night, elevation]) => ({
  p, top: ck(top), horizon: ck(horizon), sun: ck(sun), strength, night, elevation,
}));
const RAIN_TOP = ck("#55606e"), RAIN_HORIZON = ck("#8a929c");
const GROUND_DAY = ck("#6b5f4e"), GROUND_NIGHT = ck("#1a1a2e");
const MOON = ck("#9fb0e8"), NIGHT_SKY = ck("#3a4878");

export default function Sky({ shadows }: { shadows: boolean }) {
  const dome = useRef<THREE.Mesh>(null);
  const stars = useRef<THREE.Group>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const { scene, camera } = useThree();
  const uniforms = useMemo(() => ({
    top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunColor: { value: new THREE.Color() },
    day: { value: 1 }, time: { value: 0 }, rain: { value: 0 },
  }), []);
  const fog = useMemo(() => new THREE.Fog("#000", 40, 190), []);
  const f = useMemo<Frame>(() => ({ x: 0, y: 0, z: 0, heading: 0 }), []);

  useLayoutEffect(() => {
    scene.fog = fog;
    const light = sun.current!;
    scene.add(light.target);
    return () => {
      scene.fog = null;
      scene.remove(light.target);
    };
  }, [scene, fog]);

  useFrame((state) => {
    const p = Math.min(1, Math.max(0, ride.distance / ROUTE_END));
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const k = THREE.MathUtils.smoothstep(p, a.p, b.p);
    const rain = ride.rain;

    ride.night = THREE.MathUtils.lerp(a.night, b.night, k);
    world.night.value = Math.min(1, ride.night + rain * 0.25);
    uniforms.top.value.lerpColors(a.top, b.top, k).lerp(RAIN_TOP, rain * 0.6 * (1 - ride.night));
    uniforms.horizon.value.lerpColors(a.horizon, b.horizon, k).lerp(RAIN_HORIZON, rain * 0.6 * (1 - ride.night));
    uniforms.sunColor.value.lerpColors(a.sun, b.sun, k);
    uniforms.day.value = 1 - ride.night;
    uniforms.rain.value = rain;
    uniforms.time.value = state.clock.elapsedTime;
    world.sky.value.copy(uniforms.horizon.value).lerp(uniforms.top.value, 0.4);
    fog.color.copy(uniforms.horizon.value);
    fog.near = 40 - rain * 25;
    fog.far = 190 - rain * 110;

    // the sun rises on the right, crosses ahead of the rider and sets on the left
    const el = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a.elevation, b.elevation, k));
    const az = THREE.MathUtils.lerp(0.45, Math.PI - 0.45, p);
    uniforms.sunDir.value.set(Math.cos(az) * Math.cos(el), Math.sin(el), -Math.sin(az) * Math.cos(el));

    frameAt(ride.distance + 6, LANE, f);
    if (sun.current) {
      // after sunset the moon takes over, so the road stays readable at night
      const strength = Math.max(THREE.MathUtils.lerp(a.strength, b.strength, k), ride.night * 0.35) * (1 - rain * 0.55);
      sun.current.color.copy(uniforms.sunColor.value).lerp(MOON, THREE.MathUtils.smoothstep(ride.night, 0.5, 1));
      sun.current.intensity = strength;
      // light from the sun's direction, aimed at the rider (or from the moon's side once it's set)
      const lightDir = uniforms.sunDir.value.y > 0.05 ? uniforms.sunDir.value : uniforms.sunDir.value.clone().setY(0.6).normalize();
      sun.current.position.set(f.x + lightDir.x * 80, f.y + lightDir.y * 80, f.z + lightDir.z * 80);
      sun.current.target.position.set(f.x, f.y, f.z);
    }
    if (hemi.current) {
      hemi.current.color.copy(world.sky.value).lerp(NIGHT_SKY, ride.night * 0.7);
      hemi.current.groundColor.lerpColors(GROUND_DAY, GROUND_NIGHT, ride.night);
      hemi.current.intensity = 0.9 + (1 - ride.night) * 0.4;
    }
    dome.current?.position.copy(camera.position);
    if (stars.current) {
      stars.current.position.copy(camera.position);
      stars.current.visible = ride.night > 0.5 && rain < 0.3;
    }
  });

  return (
    <>
      <mesh ref={dome} renderOrder={-1} frustumCulled={false}>
        <sphereGeometry args={[260, 32, 16]} />
        <shaderMaterial vertexShader={VERT} fragmentShader={FRAG} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>
      <group ref={stars}>
        <Stars radius={180} depth={40} count={1800} factor={4} fade speed={0.4} />
      </group>
      <hemisphereLight ref={hemi} args={["#cfe4ff", "#6b5f4e", 1]} />
      <directionalLight
        ref={sun}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-near={1}
        shadow-camera-far={200}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
    </>
  );
}
