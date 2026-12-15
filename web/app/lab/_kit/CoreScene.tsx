"use client";

import { AdaptiveDpr, ContactShadows, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { type MutableRefObject, useMemo, useRef } from "react";
import * as THREE from "three";

type Pal = { bands: string[]; seam: string; soil: string; base: string; glow: string; key: string; sky: string; ground: string };

const PAL: Record<"light" | "dark", Pal> = {
  dark: {
    bands: ["#3b3731", "#4b4339", "#2d2b28", "#5c4f40", "#403b34", "#6a5844", "#35312c"],
    seam: "#b47a3c",
    soil: "#2b2c25",
    base: "#1a1917",
    glow: "#ff9a5c",
    key: "#ffe2c4",
    sky: "#9aa3b5",
    ground: "#2a2018",
  },
  light: {
    bands: ["#ddd3c3", "#c9b9a1", "#e8dfd1", "#bba486", "#d3c5af", "#aa9174", "#e2d6c2"],
    seam: "#c8743f",
    soil: "#8d8a6c",
    base: "#7d7466",
    glow: "#ff7a3d",
    key: "#fff3e2",
    sky: "#e9eef5",
    ground: "#b8a68e",
  },
};

/** Seeded random so both halves and every theme draw the same rock. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function strata(p: Pal): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  const r = rng(7);
  let y = 0;
  let k = 0;
  while (y < 1024) {
    const th = 26 + r() * 110;
    const seam = k === 4;
    g.fillStyle = seam ? p.seam : p.bands[Math.floor(r() * p.bands.length)]!;
    g.beginPath();
    const a = r() * 6;
    g.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + Math.sin(x * 0.006 + a) * 6 + Math.sin(x * 0.031 + a) * 1.6);
    g.lineTo(1024, y + th + 12);
    g.lineTo(0, y + th + 12);
    g.fill();
    g.fillStyle = "rgba(0,0,0,0.16)";
    g.fillRect(0, y, 1024, 1.2);
    y += seam ? 18 : th;
    k++;
  }
  // grain and pebbles
  for (let i = 0; i < 26000; i++) {
    const v = r();
    g.fillStyle = v > 0.5 ? `rgba(255,255,255,${r() * 0.09})` : `rgba(0,0,0,${r() * 0.14})`;
    const s = r() < 0.02 ? 2 + r() * 3 : 1 + r();
    g.fillRect(r() * 1024, r() * 1024, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function soil(p: Pal): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = p.soil;
  g.fillRect(0, 0, 512, 512);
  const r = rng(3);
  for (let i = 0; i < 18000; i++) {
    g.fillStyle = r() > 0.5 ? `rgba(255,255,240,${r() * 0.1})` : `rgba(0,0,0,${r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const W = 2.1,
  H = 1.45,
  D = 2.6,
  GAP = 0.035;

/** Low hills on the top face, continuous across the fault so the scarp reads as a cut. */
function height(x: number, z: number) {
  return (
    0.07 * Math.sin(x * 1.3 + 0.4) * Math.cos(z * 1.1) +
    0.035 * Math.sin(x * 3.7 + z * 2.3) +
    0.015 * Math.sin(x * 9.1 - z * 7.7)
  );
}

function half(side: -1 | 1) {
  const geo = new THREE.BoxGeometry(W, H, D, 48, 1, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const ox = side * (W / 2 + GAP / 2);
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > H / 2 - 1e-4) pos.setY(i, H / 2 + height(pos.getX(i) + ox, pos.getZ(i)));
  }
  geo.computeVertexNormals();
  return geo;
}

function Block({ theme, prog, pointer }: Props) {
  const p = PAL[theme];
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ map: strata(p), roughness: 0.92, metalness: 0 });
    side.bumpMap = side.map;
    side.bumpScale = 1.6;
    const top = new THREE.MeshStandardMaterial({ map: soil(p), roughness: 1 });
    top.bumpMap = top.map;
    top.bumpScale = 2.2;
    const bottom = new THREE.MeshStandardMaterial({ color: p.base, roughness: 1 });
    return [side, side, top, bottom, side, side];
  }, [p]);
  const geos = useMemo(() => [half(-1), half(1)] as const, []);
  const group = useRef<THREE.Group>(null);
  const right = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const slip = useRef(0);
  useFrame((_, dt) => {
    const target = 0.05 + prog.current * 0.62;
    slip.current += (target - slip.current) * Math.min(1, dt * 5);
    if (right.current) right.current.position.y = -slip.current;
    if (group.current) {
      const ry = -0.62 + pointer.current.x * 0.22 + prog.current * 0.75;
      const rx = pointer.current.y * 0.08;
      group.current.rotation.y += (ry - group.current.rotation.y) * Math.min(1, dt * 3);
      group.current.rotation.x += (rx - group.current.rotation.x) * Math.min(1, dt * 3);
    }
    const heat = Math.min(1, slip.current * 1.6);
    if (glow.current) glow.current.opacity = 0.25 + heat * 0.75;
    if (lamp.current) lamp.current.intensity = heat * 3.2;
  });
  return (
    <group ref={group} position={[0, 0.05, 0]}>
      <mesh geometry={geos[0]} material={mats} position={[-(W / 2 + GAP / 2), 0, 0]} castShadow receiveShadow />
      <mesh ref={right} geometry={geos[1]} material={mats} position={[W / 2 + GAP / 2, 0, 0]} castShadow receiveShadow />
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[GAP * 0.6, H * 0.9, D * 0.99]} />
        <meshBasicMaterial ref={glow} color={p.glow} transparent opacity={0.3} toneMapped={false} />
      </mesh>
      <pointLight ref={lamp} position={[0, 0.1, D / 2 + 0.25]} color={p.glow} distance={2.6} decay={2} intensity={0} />
    </group>
  );
}

type Props = {
  theme: "light" | "dark";
  prog: MutableRefObject<number>;
  pointer: MutableRefObject<{ x: number; y: number }>;
};

export default function CoreScene(props: Props) {
  const p = PAL[props.theme];
  return (
    <Canvas
      className="core-canvas"
      dpr={[1, 1.75]}
      shadows
      camera={{ position: [6.1, 3.9, 7.6], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ camera }) => camera.lookAt(0, -0.15, 0)}
    >
      <AdaptiveDpr pixelated />
      <hemisphereLight args={[p.sky, p.ground, props.theme === "dark" ? 0.55 : 0.9]} />
      <directionalLight
        position={[4.5, 6.5, 3.2]}
        intensity={props.theme === "dark" ? 2.4 : 2.8}
        color={p.key}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-5, 2, -4]} intensity={0.5} color={p.sky} />
      <Block {...props} />
      <ContactShadows position={[0, -H / 2 - 0.62, 0]} opacity={props.theme === "dark" ? 0.7 : 0.45} scale={10} blur={2.6} far={3} resolution={512} />
      <Sparkles count={46} scale={[6, 3, 6]} size={1.6} speed={0.18} opacity={0.55} color={p.glow} />
    </Canvas>
  );
}
