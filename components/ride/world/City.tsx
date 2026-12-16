"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ROUTE_END, SPACING, STOPS, ride, stopAt } from "@/lib/ride";
import { ROAD_W, along, rng, world } from "./place";

/*
  The towns along the road: buildings with real facades, rooftop clutter, street trees, street lamps
  and parked cars; and trees in the countryside between towns.
  Facades are drawn by a shader from each building's real size, so windows keep a constant size on
  every building: reflective glass by day, some of them lit at night.
*/

// realistic facade colours: concrete, sandstone, brick, slate, render
const FACADES = ["#c9bba8", "#a9a49c", "#8d9198", "#b5785a", "#ddd5c6", "#6f7f8f", "#9b8e80", "#c7c2b6", "#7d6a5c", "#b9c2c9"];

/** Adds windows to a standard material, from world position, so they never stretch. */
function facadeMaterial() {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.05 });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = world.night;
    shader.uniforms.uSky = world.sky;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>
        varying vec3 vFPos; varying vec3 vFNormal; varying float vSeed;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        #ifdef USE_INSTANCING
          mat4 fM = modelMatrix * instanceMatrix;
          vSeed = fract(instanceMatrix[3].x * 0.1371 + instanceMatrix[3].z * 0.7313);
        #else
          mat4 fM = modelMatrix;
          vSeed = 0.0;
        #endif
        vFPos = (fM * vec4(transformed, 1.0)).xyz;
        vFNormal = normalize(mat3(fM) * objectNormal);`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uNight; uniform vec3 uSky;
        varying vec3 vFPos; varying vec3 vFNormal; varying float vSeed;
        float fHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 fN = normalize(vFNormal);
        float fWin = 0.0, fLit = 0.0;
        if (abs(fN.y) < 0.5) {
          vec3 fT = normalize(cross(vec3(0.0, 1.0, 0.0), fN));
          float fu = dot(vFPos, fT) / 1.8 + vSeed * 7.0;
          float fv = vFPos.y / 3.2;
          vec2 fc = fract(vec2(fu, fv));
          if (vSeed > 0.66) {
            // glass tower: continuous ribbon windows
            fWin = step(0.1, fc.y) * step(fc.y, 0.9) * step(0.03, fc.x) * step(fc.x, 0.97);
          } else {
            fWin = step(0.17, fc.x) * step(fc.x, 0.83) * step(0.24, fc.y) * step(fc.y, 0.8);
          }
          fLit = step(0.62, fHash(floor(vec2(fu, fv)) + vSeed * 31.0));
          // glass mirrors the sky by day, goes dark at night
          vec3 glass = mix(vec3(0.05, 0.07, 0.12), uSky * 0.85, 0.6 * (1.0 - uNight));
          diffuseColor.rgb = mix(diffuseColor.rgb, glass, fWin);
          diffuseColor.rgb *= 1.0 - 0.15 * step(0.95, fc.y) * (1.0 - fWin); // floor lines
        } else {
          diffuseColor.rgb *= 0.72; // roof
        }`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.15, fWin);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        vec3 fWarm = mix(vec3(1.0, 0.72, 0.42), vec3(0.72, 0.8, 1.0), step(0.8, fract(vSeed * 13.0)));
        totalEmissiveRadiance += fWin * fLit * fWarm * smoothstep(0.25, 0.9, uNight) * 1.1;`);
  };
  mat.customProgramCacheKey = () => "ride-facade";
  return mat;
}

/** Parked cars: an instanced body and cabin, coloured per car. */
const CAR_COLORS = ["#c0392b", "#f4f1ec", "#1f2a44", "#7f8c8d", "#2d6a4f", "#e1b12c", "#111114", "#3B7DD8"];

export default function City() {
  const buildings = useRef<THREE.InstancedMesh>(null);
  const roofUnits = useRef<THREE.InstancedMesh>(null);
  const tanks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  const pines = useRef<THREE.InstancedMesh>(null);
  const trunks = useRef<THREE.InstancedMesh>(null);
  const poles = useRef<THREE.InstancedMesh>(null);
  const bulbs = useRef<THREE.InstancedMesh>(null);
  const carBodies = useRef<THREE.InstancedMesh>(null);
  const carCabins = useRef<THREE.InstancedMesh>(null);
  const carWheels = useRef<THREE.InstancedMesh>(null);
  const bulbMat = useRef<THREE.MeshStandardMaterial>(null);
  const pools = useRef<THREE.InstancedMesh>(null);
  const poolMat = useRef<THREE.MeshBasicMaterial>(null);
  const poolTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,214,150,0.9)");
    r.addColorStop(0.45, "rgba(255,190,120,0.35)");
    r.addColorStop(1, "rgba(255,180,110,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  const poolGeo = useMemo(() => new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), []);
  const facade = useMemo(facadeMaterial, []);
  // wheels lie on their side
  const wheelGeo = useMemo(() => new THREE.CylinderGeometry(0.34, 0.34, 0.25, 12).rotateZ(Math.PI / 2), []);

  // everything is laid out by distance along the road (s) and distance to the side (lateral)
  const layout = useMemo(() => {
    const r = rng(42);
    const b: { s: number; lat: number; w: number; d: number; h: number; color: THREE.Color }[] = [];
    const tint = (i: number) => new THREE.Color(FACADES[Math.floor(r() * FACADES.length)]).lerp(new THREE.Color(STOPS[i].color), 0.06);
    const crownsAt: { s: number; lat: number; k: number }[] = [];
    const pinesAt: { s: number; lat: number; k: number }[] = [];
    const cars: { s: number; lat: number; color: THREE.Color }[] = [];

    STOPS.forEach((stop, i) => {
      const start = stopAt(i) + 4;
      const tall = stop.id === "work" || stop.id === "hawky" ? 1.6 : stop.id === "start" || stop.id === "contact" ? 1.15 : 1;
      for (const side of [-1, 1]) {
        let s = start;
        while (s < start + SPACING * 0.6) {
          const w = 4 + r() * 5, d = 4 + r() * 4;
          const lat = side * (ROAD_W / 2 + 3.4 + w / 2 + r() * 1.5);
          b.push({ s: s + d / 2, lat, w, d, h: (6 + r() * 14) * tall, color: tint(i) });
          // a taller row behind, for a skyline
          if (r() < 0.8) b.push({ s: s + d / 2 + r() * 3, lat: lat + side * (w / 2 + 5 + r() * 6), w: 5 + r() * 6, d: 5 + r() * 3, h: (12 + r() * 26) * tall, color: tint(i) });
          s += d + 1 + r() * 2;
        }
        // street trees on the pavement, and parked cars at the kerb
        for (let ts = start + 3; ts < start + SPACING * 0.58; ts += 8 + r() * 4) crownsAt.push({ s: ts, lat: side * (ROAD_W / 2 + 1.35), k: 0.8 + r() * 0.4 });
        for (let cs = start + 2; cs < start + SPACING * 0.56; cs += 5.2 + r() * 3) {
          if (r() < 0.45) continue;
          cars.push({ s: cs, lat: side * 3.55, color: new THREE.Color(CAR_COLORS[Math.floor(r() * CAR_COLORS.length)]) });
        }
      }
      // countryside to the next town: pines
      const end = i < STOPS.length - 1 ? stopAt(i + 1) - 6 : stopAt(i) + 120;
      for (let s = start + SPACING * 0.64; s < end; s += 2 + r() * 2.5) {
        for (const side of [-1, 1]) {
          if (r() < 0.3) continue;
          pinesAt.push({ s, lat: side * (ROAD_W / 2 + 3 + r() * 18), k: 0.8 + r() * 1 });
        }
      }
    });
    for (let s = -18; s < 22; s += 2.6) for (const side of [-1, 1]) pinesAt.push({ s, lat: side * (ROAD_W / 2 + 3 + r() * 12), k: 0.8 + r() * 0.8 });

    // rooftop clutter: AC units on most roofs, water tanks on some
    const units: { s: number; lat: number; h: number; k: number }[] = [];
    const tanksAt: { s: number; lat: number; h: number }[] = [];
    b.forEach((bd) => {
      const n = Math.floor(r() * 3);
      for (let k = 0; k < n; k++) units.push({ s: bd.s + (r() - 0.5) * bd.d * 0.6, lat: bd.lat + (r() - 0.5) * bd.w * 0.6, h: bd.h, k: 0.6 + r() * 0.8 });
      if (r() < 0.25) tanksAt.push({ s: bd.s + (r() - 0.5) * bd.d * 0.4, lat: bd.lat + (r() - 0.5) * bd.w * 0.4, h: bd.h });
    });
    return { b, units, tanksAt, crownsAt, pinesAt, cars };
  }, []);

  const lampCount = Math.ceil((ROUTE_END + 40) / 14) * 2;
  const trunkCount = layout.crownsAt.length + layout.pinesAt.length;

  useLayoutEffect(() => {
    const c = new THREE.Color();
    layout.b.forEach((bd, i) => {
      // sink each block 4 units into the ground, so it never floats on a slope
      buildings.current!.setMatrixAt(i, along(bd.s, bd.lat, (bd.h - 4) / 2, [bd.w, bd.h + 4, bd.d]));
      buildings.current!.setColorAt(i, bd.color);
    });
    layout.units.forEach((u, i) => roofUnits.current!.setMatrixAt(i, along(u.s, u.lat, u.h + 0.35 * u.k, [1.2 * u.k, 0.7 * u.k, 0.9 * u.k])));
    layout.tanksAt.forEach((t, i) => tanks.current!.setMatrixAt(i, along(t.s, t.lat, t.h + 1.2, [1, 1, 1])));
    layout.crownsAt.forEach((t, i) => {
      crowns.current!.setMatrixAt(i, along(t.s, t.lat, 0.16 + 2.6 * t.k, [t.k, t.k * 1.1, t.k]));
      trunks.current!.setMatrixAt(i, along(t.s, t.lat, 0.16 + 0.9 * t.k, [t.k, t.k * 1.8, t.k]));
    });
    layout.pinesAt.forEach((t, i) => {
      pines.current!.setMatrixAt(i, along(t.s, t.lat, 0.9 + 1.4 * t.k, [t.k, t.k, t.k]));
      trunks.current!.setMatrixAt(layout.crownsAt.length + i, along(t.s, t.lat, 0.2 * t.k, [t.k, t.k * 1.6, t.k]));
    });
    for (let i = 0; i < lampCount; i++) {
      const side = i % 2 ? 1 : -1;
      const s = Math.floor(i / 2) * 14 + (side > 0 ? 7 : 0);
      poles.current!.setMatrixAt(i, along(s, side * (ROAD_W / 2 + 0.6), 2.2, [1, 1, 1]));
      bulbs.current!.setMatrixAt(i, along(s, side * (ROAD_W / 2 + 0.38), 4.3, [1, 1, 1]));
      pools.current!.setMatrixAt(i, along(s, side * (ROAD_W / 2 - 1.2), 0.03, [1, 1, 1], true));
    }
    layout.cars.forEach((car, i) => {
      const turn = car.lat < 0 ? Math.PI : 0; // cars on the left face the other way
      carBodies.current!.setMatrixAt(i, along(car.s, car.lat, 0.55, [1, 1, 1], false, turn));
      carCabins.current!.setMatrixAt(i, along(car.s + 0.2, car.lat, 1.05, [1, 1, 1], false, turn));
      carBodies.current!.setColorAt(i, car.color);
      carCabins.current!.setColorAt(i, c.set("#1b222c").lerp(car.color, 0.15)); // tinted glass
      [-1, 1].forEach((sx, a) => [-1.3, 1.3].forEach((sz, k) => carWheels.current!.setMatrixAt(i * 4 + a * 2 + k, along(car.s + sz, car.lat + sx * 0.82, 0.34, [1, 1, 1], false, turn))));
    });
    [buildings, roofUnits, tanks, crowns, pines, trunks, poles, bulbs, pools, carBodies, carCabins, carWheels].forEach((m) => {
      m.current!.instanceMatrix.needsUpdate = true;
      if (m.current!.instanceColor) m.current!.instanceColor.needsUpdate = true;
      m.current!.computeBoundingSphere();
    });
  }, [layout, lampCount]);

  // street lamps switch on as the light goes
  useFrame(() => {
    const on = THREE.MathUtils.smoothstep(ride.night, 0.15, 0.6);
    if (bulbMat.current) bulbMat.current.emissiveIntensity = 0.2 + on * 2.6;
    if (poolMat.current) poolMat.current.opacity = on * 0.6;
    if (pools.current) pools.current.visible = on > 0.01;
  });

  return (
    <group>
      <instancedMesh ref={buildings} args={[undefined, facade, layout.b.length]} castShadow receiveShadow>
        <boxGeometry />
      </instancedMesh>
      <instancedMesh ref={roofUnits} args={[undefined, undefined, layout.units.length]} castShadow>
        <boxGeometry />
        <meshStandardMaterial color="#9a9da3" roughness={0.6} metalness={0.4} />
      </instancedMesh>
      <instancedMesh ref={tanks} args={[undefined, undefined, layout.tanksAt.length]} castShadow>
        <cylinderGeometry args={[0.8, 0.8, 1.6, 12]} />
        <meshStandardMaterial color="#6d5a4a" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, layout.crownsAt.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.25, 1]} />
        <meshStandardMaterial color="#4f7d3a" roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={pines} args={[undefined, undefined, layout.pinesAt.length]} castShadow receiveShadow>
        <coneGeometry args={[0.9, 2.8, 7]} />
        <meshStandardMaterial color="#3d6b47" roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[undefined, undefined, trunkCount]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 1, 6]} />
        <meshStandardMaterial color="#5b4636" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={poles} args={[undefined, undefined, lampCount]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 4.4, 6]} />
        <meshStandardMaterial color="#5e6168" metalness={0.6} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={bulbs} args={[undefined, undefined, lampCount]}>
        <boxGeometry args={[0.55, 0.08, 0.22]} />
        <meshStandardMaterial ref={bulbMat} color="#e8e4dc" emissive="#FFD9A0" emissiveIntensity={0.2} />
      </instancedMesh>
      <instancedMesh ref={pools} args={[poolGeo, undefined, lampCount]} renderOrder={1} frustumCulled={false}>
        <meshBasicMaterial ref={poolMat} map={poolTex} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} polygonOffset polygonOffsetFactor={-2} />
      </instancedMesh>
      <instancedMesh ref={carBodies} args={[undefined, undefined, layout.cars.length]} castShadow receiveShadow>
        <boxGeometry args={[1.75, 0.6, 4.2]} />
        <meshStandardMaterial roughness={0.35} metalness={0.5} />
      </instancedMesh>
      <instancedMesh ref={carCabins} args={[undefined, undefined, layout.cars.length]} castShadow>
        <boxGeometry args={[1.55, 0.5, 2.2]} />
        <meshStandardMaterial roughness={0.2} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={carWheels} args={[wheelGeo, undefined, layout.cars.length * 4]}>
        <meshStandardMaterial color="#141317" roughness={0.9} />
      </instancedMesh>
    </group>
  );
}
