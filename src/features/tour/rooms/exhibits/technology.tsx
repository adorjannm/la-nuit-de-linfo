'use client';

import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import {
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type Group,
  type Mesh,
} from 'three';
import type { ExhibitArtProps, RoomProps, TopicArt } from '../../contracts';
import { HOLO_TIME, HoloBeam, HoloPanel, HoloRing, HoloSolid, holoMaterial } from '../../kit/hologram';
import { BOX, CYLINDER, PLANE, glass, glow, haze, metal } from '../../kit/materials';

/* ───────────────────────────── shared pieces ───────────────────────────── */

const ACCENT = '#7f97ff';
const DOT = new SphereGeometry(1, 10, 8);
const DUMMY = new Object3D();
const BLACK_GLASS = new MeshStandardMaterial({ color: '#05060c', roughness: 0.12, metalness: 0.6 });
const GRAPHITE = new MeshStandardMaterial({ color: '#1b1f2e', roughness: 0.45, metalness: 0.7 });
const CANVAS_WHITE = new MeshStandardMaterial({ color: '#eceae4', roughness: 0.9, metalness: 0 });

/** Brass base disc and two thin posts: what a museum keeps when the object is gone. */
function Mounts() {
  const brass = metal('#cdb083');
  return (
    <group>
      <mesh geometry={CYLINDER} material={brass} position={[0, 0.02, 0]} scale={[0.5, 0.04, 0.5]} />
      <mesh geometry={BOX} material={brass} position={[-0.3, 0.25, 0]} scale={[0.03, 0.5, 0.03]} />
      <mesh geometry={BOX} material={brass} position={[0.3, 0.25, 0]} scale={[0.03, 0.5, 0.03]} />
    </group>
  );
}

/** Erased: empty mounts, a flickering ghost of the silhouette, a dead label light. */
function Erased({ reducedMotion, children }: { reducedMotion: boolean; children: ReactNode }) {
  const ghost = useRef<Group>(null);
  useFrame(() => {
    if (!ghost.current || reducedMotion) return;
    const t = HOLO_TIME.value;
    ghost.current.visible = Math.sin(t * 13.1) + Math.sin(t * 7.3) > -0.9;
  });
  return (
    <group>
      <Mounts />
      <group ref={ghost}>{children}</group>
      <HoloRing radius={0.5} at={[0, 0.06, 0]} color="#a8574d" opacity={0.45} />
      {/* the dead label light */}
      <mesh geometry={BOX} material={glow('#2a0f0c', 1)} position={[0, 0.05, 0.62]} scale={[0.36, 0.04, 0.02]} />
    </group>
  );
}

const GHOST = '#8a8f99';

/** Idle turn driven by hologram time, faster when the visitor stands in front. */
function useTurn(ref: RefObject<Group | null>, speed: number, active: boolean, reducedMotion: boolean, swing = 0.5) {
  const phase = useRef(0);
  useFrame((_, dt) => {
    if (!ref.current || reducedMotion) return;
    phase.current += Math.min(dt, 0.05) * speed * (active ? 3 : 1);
    ref.current.rotation.y = Math.sin(phase.current) * swing;
  });
}

/* ───────────────────────────── 0 · the smartphone ───────────────────────────── */

const ICON_COLS = 4;
const ICON_ROWS = 6;
const HALO_DOTS = 14;

function Smartphone({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const body = useRef<Group>(null);
  const halo = useRef<Group>(null);
  const icons = useRef<InstancedMesh>(null);
  const lite = quality === 'lite';
  useTurn(body, 0.5, active, reducedMotion, 0.45);

  useLayoutEffect(() => {
    const mesh = icons.current;
    if (!mesh) return;
    let i = 0;
    for (let r = 0; r < ICON_ROWS; r += 1) {
      for (let c = 0; c < ICON_COLS; c += 1) {
        DUMMY.position.set((c - 1.5) * 0.105, 1.48 - r * 0.12, 0.036);
        DUMMY.rotation.set(0, 0, 0);
        DUMMY.scale.set(0.07, 0.07, 0.005);
        DUMMY.updateMatrix();
        mesh.setMatrixAt(i, DUMMY.matrix);
        const tint = new Color(accent).lerp(new Color('#ffffff'), ((r * 7 + c * 3) % 5) / 6);
        mesh.setColorAt(i, tint);
        i += 1;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [accent, erased]);

  useFrame((_, dt) => {
    if (!halo.current || reducedMotion) return;
    halo.current.rotation.y += Math.min(dt, 0.05) * (active ? 1.6 : 0.35);
  });

  if (erased) {
    return (
      <Erased reducedMotion={reducedMotion}>
        <mesh geometry={BOX} material={holoMaterial(GHOST, 0.1)} position={[0, 1.15, 0]} scale={[0.5, 1.0, 0.06]} />
      </Erased>
    );
  }

  return (
    <group>
      <Mounts />
      {/* cradle */}
      <mesh geometry={BOX} material={GRAPHITE} position={[0, 0.58, 0]} scale={[0.6, 0.1, 0.22]} />
      <group ref={body}>
        {/* the slab */}
        <mesh geometry={BOX} material={BLACK_GLASS} position={[0, 1.15, 0]} scale={[0.5, 1.0, 0.06]} />
        <mesh geometry={BOX} material={metal('#aab4d8')} position={[0, 1.15, 0]} scale={[0.52, 1.02, 0.045]} />
        {/* screen glow and app grid */}
        <mesh geometry={PLANE} material={glow('#121a3c', 1)} position={[0, 1.15, 0.031]} scale={[0.46, 0.94, 1]} />
        <instancedMesh ref={icons} args={[BOX, glow('#ffffff', 1.6), ICON_COLS * ICON_ROWS]} />
        <mesh geometry={BOX} material={glow('#ffffff', 2)} position={[0, 0.74, 0.036]} scale={[0.14, 0.012, 0.005]} />
      </group>
      {/* notification halo */}
      <group ref={halo} position={[0, 1.15, 0]}>
        {Array.from({ length: lite ? 8 : HALO_DOTS }, (_, i) => {
          const a = (i / (lite ? 8 : HALO_DOTS)) * Math.PI * 2;
          return (
            <mesh
              key={i}
              geometry={DOT}
              material={glow(i % 3 === 0 ? '#ff5d6c' : accent, 2.2)}
              position={[Math.cos(a) * 0.62, Math.sin(a * 2) * 0.08, Math.sin(a) * 0.62]}
              scale={0.028}
            />
          );
        })}
      </group>
      <HoloRing radius={0.62} at={[0, 1.15, 0]} color={accent} tilt={0} opacity={0.5} />
      {active ? <HoloPanel size={[0.7, 0.22]} at={[0, 1.95, 0.1]} color={accent} opacity={0.4} /> : null}
      <HoloBeam radius={0.42} height={1.9} at={[0, 0.04, 0]} color={accent} opacity={active ? 0.14 : 0.07} />
    </group>
  );
}

/* ───────────────────────────── 1 · deep learning ───────────────────────────── */

const LAYERS = [4, 6, 6, 5, 3];
const LAYER_X = [-0.66, -0.33, 0, 0.33, 0.66];
const NEURONS = LAYERS.reduce((a, b) => a + b, 0);
const THREAD = new TubeGeometry(
  new CatmullRomCurve3([
    new Vector3(-0.85, 1.0, 0),
    new Vector3(-0.66, 1.18, 0.1),
    new Vector3(-0.33, 0.92, -0.08),
    new Vector3(0, 1.25, 0.06),
    new Vector3(0.33, 1.02, -0.05),
    new Vector3(0.66, 1.15, 0.04),
    new Vector3(0.82, 1.12, 0),
  ]),
  80,
  0.008,
  6,
  false,
);

function neuronPos(layer: number, i: number): [number, number, number] {
  const n = LAYERS[layer];
  return [LAYER_X[layer], 1.12 + (i - (n - 1) / 2) * 0.13, ((i * 37) % 5) * 0.02 - 0.04];
}

function DeepLearning({ accent, erased, active, reducedMotion }: ExhibitArtProps) {
  const dots = useRef<InstancedMesh>(null);
  const point = useRef<Mesh>(null);

  useLayoutEffect(() => {
    const mesh = dots.current;
    if (!mesh) return;
    let k = 0;
    LAYERS.forEach((n, layer) => {
      for (let i = 0; i < n; i += 1) {
        DUMMY.position.set(...neuronPos(layer, i));
        DUMMY.rotation.set(0, 0, 0);
        DUMMY.scale.setScalar(0.03);
        DUMMY.updateMatrix();
        mesh.setMatrixAt(k, DUMMY.matrix);
        k += 1;
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [erased]);

  useFrame(() => {
    if (!point.current || reducedMotion) return;
    const t = HOLO_TIME.value;
    point.current.scale.setScalar(0.06 + Math.sin(t * (active ? 6 : 2)) * 0.015 + (active ? 0.02 : 0));
  });

  if (erased) {
    return (
      <Erased reducedMotion={reducedMotion}>
        {LAYER_X.map((x) => (
          <mesh key={x} geometry={PLANE} material={holoMaterial(GHOST, 0.1)} position={[x, 1.12, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.5, 0.9, 1]} />
        ))}
      </Erased>
    );
  }

  return (
    <group>
      <Mounts />
      {/* steel rail holding the sheets */}
      <mesh geometry={BOX} material={metal('#aab4d8')} position={[0, 0.58, 0]} scale={[1.6, 0.06, 0.16]} />
      {LAYER_X.map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh geometry={BOX} material={GRAPHITE} position={[0, 0.63, 0]} scale={[0.08, 0.06, 0.4]} />
          <mesh geometry={PLANE} material={glass('#a9b8ff')} position={[0, 1.12, 0]} rotation={[0, Math.PI / 2 - 0.25, 0]} scale={[0.5, 0.9 - Math.abs(i - 2) * 0.08, 1]} />
        </group>
      ))}
      <instancedMesh ref={dots} args={[DOT, glow(accent, 2.4), NEURONS]} />
      <mesh geometry={THREAD} material={glow('#dfe5ff', active ? 3 : 1.8)} />
      <mesh ref={point} geometry={DOT} material={glow('#ffffff', 4)} position={[0.86, 1.12, 0]} scale={0.06} />
      <HoloRing radius={0.16} at={[0.86, 1.12, 0]} color={accent} tilt={1.4} />
      {active ? <HoloSolid shape="ico" size={0.14} at={[0.86, 1.12, 0]} color={accent} opacity={0.5} /> : null}
    </group>
  );
}

/* ───────────────────────────── 2 · AlphaFold ───────────────────────────── */

function foldCurve(): CatmullRomCurve3 {
  const pts: Vector3[] = [];
  // loose half: a wandering line rising from the left
  for (let i = 0; i <= 8; i += 1) {
    const s = i / 8;
    pts.push(new Vector3(-0.7 + s * 0.55, 0.7 + s * 0.4 + Math.sin(s * 9) * 0.06, Math.cos(s * 7) * 0.08));
  }
  // folded half: a helix, a hairpin sheet, a second helix
  for (let i = 1; i <= 30; i += 1) {
    const a = i * 0.65;
    pts.push(new Vector3(-0.1 + Math.cos(a) * 0.14, 1.1 + i * 0.022, Math.sin(a) * 0.14));
  }
  pts.push(new Vector3(0.15, 1.8, 0.1), new Vector3(0.3, 1.2, 0.12), new Vector3(0.38, 1.75, 0.0), new Vector3(0.46, 1.15, -0.1));
  for (let i = 1; i <= 22; i += 1) {
    const a = i * 0.7;
    pts.push(new Vector3(0.45 + Math.cos(a) * 0.12, 1.12 - i * 0.02, Math.sin(a) * 0.12));
  }
  return new CatmullRomCurve3(pts);
}

const FOLD = foldCurve();
const FOLD_TUBE = new TubeGeometry(FOLD, 360, 0.022, 8, false);
const FOLD_TUBE_LITE = new TubeGeometry(FOLD, 160, 0.022, 5, false);

function AlphaFold({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const spin = useRef<Group>(null);
  const tube = quality === 'lite' ? FOLD_TUBE_LITE : FOLD_TUBE;
  useTurn(spin, 0.35, active, reducedMotion, 0.8);

  if (erased) {
    return (
      <Erased reducedMotion={reducedMotion}>
        <mesh geometry={tube} material={holoMaterial(GHOST, 0.12)} />
      </Erased>
    );
  }

  return (
    <group>
      <Mounts />
      {/* stone column with a steel collar */}
      <mesh geometry={CYLINDER} material={GRAPHITE} position={[0, 0.32, 0]} scale={[0.16, 0.6, 0.16]} />
      <mesh geometry={CYLINDER} material={metal('#aab4d8')} position={[0, 0.64, 0]} scale={[0.22, 0.04, 0.22]} />
      <group ref={spin}>
        <mesh geometry={tube} material={holoMaterial(accent, active ? 0.85 : 0.6)} />
        <mesh geometry={tube} material={glow('#cfd8ff', 1.2)} scale={[0.985, 1, 0.985]} visible={active} />
      </group>
      <HoloRing radius={0.55} at={[0, 0.68, 0]} color={accent} />
      <HoloBeam radius={0.5} height={1.5} at={[0, 0.66, 0]} color={accent} opacity={active ? 0.12 : 0.06} />
    </group>
  );
}

/* ───────────────────────────── 3 · generative AI ───────────────────────────── */

function paintLandscape(): CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const g = c.getContext('2d');
  if (!g) return null;
  g.fillStyle = '#eceae4';
  g.fillRect(0, 0, 256, 192);
  // right half: a landscape drawn in light
  const sky = g.createLinearGradient(0, 0, 0, 120);
  sky.addColorStop(0, '#1c2470');
  sky.addColorStop(1, '#c58cff');
  g.fillStyle = sky;
  g.fillRect(118, 0, 138, 192);
  g.fillStyle = '#fff3c4';
  g.beginPath();
  g.arc(200, 70, 16, 0, Math.PI * 2);
  g.fill();
  const hills: [string, number][] = [
    ['#5a6bff', 110],
    ['#2c3aa8', 130],
    ['#141b5c', 152],
  ];
  for (const [color, base] of hills) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(118, 192);
    for (let x = 118; x <= 256; x += 6) g.lineTo(x, base + Math.sin(x * 0.05 + base) * 14);
    g.lineTo(256, 192);
    g.fill();
  }
  // ragged left edge: the image is still arriving
  g.fillStyle = '#eceae4';
  for (let y = 0; y < 192; y += 8) g.fillRect(110, y, 8 + ((y * 13) % 24), 8);
  const tex = new CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

const CURSOR_DOTS = 7;

function GenerativeAI({ accent, erased, active, reducedMotion }: ExhibitArtProps) {
  const texture = useMemo(() => paintLandscape(), []);
  const cursor = useRef<Group>(null);
  const art = useMemo(() => {
    if (!texture) return null;
    const m = new MeshStandardMaterial({ map: texture, roughness: 0.85, emissive: '#ffffff', emissiveMap: texture, emissiveIntensity: 0.55 });
    return m;
  }, [texture]);
  useLayoutEffect(
    () => () => {
      art?.dispose();
      texture?.dispose();
    },
    [art, texture],
  );

  useFrame(() => {
    if (!cursor.current || reducedMotion) return;
    const t = HOLO_TIME.value;
    cursor.current.position.y = 1.25 + Math.sin(t * (active ? 2.2 : 0.8)) * 0.25;
    cursor.current.children.forEach((child, i) => {
      child.visible = Math.sin(t * 5 - i * 0.9) > -0.3;
    });
  });

  if (erased) {
    return (
      <Erased reducedMotion={reducedMotion}>
        <mesh geometry={BOX} material={holoMaterial(GHOST, 0.1)} position={[0, 1.25, 0.05]} scale={[0.9, 0.68, 0.03]} rotation={[-0.12, 0, 0]} />
      </Erased>
    );
  }

  const wood = metal('#6b5a46');
  return (
    <group>
      <Mounts />
      {/* easel */}
      <mesh geometry={BOX} material={wood} position={[-0.32, 1.0, 0.08]} rotation={[-0.12, 0, 0.12]} scale={[0.04, 1.9, 0.04]} />
      <mesh geometry={BOX} material={wood} position={[0.32, 1.0, 0.08]} rotation={[-0.12, 0, -0.12]} scale={[0.04, 1.9, 0.04]} />
      <mesh geometry={BOX} material={wood} position={[0, 0.95, -0.25]} rotation={[0.32, 0, 0]} scale={[0.04, 1.9, 0.04]} />
      <mesh geometry={BOX} material={wood} position={[0, 0.88, 0.12]} scale={[0.8, 0.04, 0.1]} />
      {/* canvas */}
      <group position={[0, 1.25, 0.05]} rotation={[-0.12, 0, 0]}>
        <mesh geometry={BOX} material={CANVAS_WHITE} scale={[0.9, 0.68, 0.03]} />
        {art ? <mesh geometry={PLANE} material={art} position={[0, 0, 0.016]} scale={[0.88, 0.66, 1]} /> : null}
        <HoloPanel size={[0.42, 0.66]} at={[0.22, 0, 0.03]} color={accent} opacity={active ? 0.22 : 0.1} />
      </group>
      {/* cursor of glowing dots at the boundary */}
      <group ref={cursor} position={[-0.02, 1.25, 0.1]}>
        {Array.from({ length: CURSOR_DOTS }, (_, i) => (
          <mesh key={i} geometry={DOT} material={glow(i === 0 ? '#ffffff' : accent, 2.5)} position={[0, -i * 0.035, 0]} scale={0.014 + (i === 0 ? 0.008 : 0)} />
        ))}
      </group>
      {active ? <HoloSolid shape="octa" size={0.1} at={[0.6, 1.8, 0.1]} color={accent} opacity={0.6} /> : null}
    </group>
  );
}

/* ───────────────────────────── decor ───────────────────────────── */

const RACK_Z = [-3.4, -10.75, -18.2, -21.4];
const RACKS: [number, number][] = RACK_Z.flatMap((z) => [
  [-7.45, z],
  [7.45, z],
]);
const LEDS_PER_RACK = 12;
const GRID_LINES_X = [-7, -5, -3, 3, 5, 7];
const GRID_LINES_Z = [-2, -5, -8, -11, -14, -17, -20, -23];
const DATA_X = [-2.4, -0.8, 0.8, 2.4];
const LED_ON = new Color(ACCENT).multiplyScalar(2.2);
const LED_AMBER = new Color('#ffb347').multiplyScalar(2);
const LED_OFF = new Color('#0b0e1c');

function Decor({ active, quality, reducedMotion }: RoomProps) {
  const racks = useRef<InstancedMesh>(null);
  const leds = useRef<InstancedMesh>(null);
  const grid = useRef<InstancedMesh>(null);
  const pulses = useRef<Group>(null);
  const lite = quality === 'lite';
  const ledCount = RACKS.length * LEDS_PER_RACK;
  const gridCount = GRID_LINES_X.length + GRID_LINES_Z.length;

  useLayoutEffect(() => {
    const r = racks.current;
    const l = leds.current;
    const g = grid.current;
    if (!r || !l || !g) return;
    RACKS.forEach(([x, z], i) => {
      DUMMY.position.set(x, 1.3, z);
      DUMMY.rotation.set(0, 0, 0);
      DUMMY.scale.set(0.9, 2.6, 1.3);
      DUMMY.updateMatrix();
      r.setMatrixAt(i, DUMMY.matrix);
      const face = x < 0 ? x + 0.46 : x - 0.46;
      for (let k = 0; k < LEDS_PER_RACK; k += 1) {
        DUMMY.position.set(face, 0.4 + Math.floor(k / 2) * 0.36, z + (k % 2 === 0 ? -0.3 : 0.3));
        DUMMY.scale.set(0.02, 0.025, 0.12);
        DUMMY.updateMatrix();
        l.setMatrixAt(i * LEDS_PER_RACK + k, DUMMY.matrix);
        l.setColorAt(i * LEDS_PER_RACK + k, (k * 7 + i) % 5 === 0 ? LED_AMBER : LED_ON);
      }
    });
    let k = 0;
    for (const x of GRID_LINES_X) {
      DUMMY.position.set(x, 0.012, -12);
      DUMMY.rotation.set(-Math.PI / 2, 0, 0);
      DUMMY.scale.set(0.02, 23, 1);
      DUMMY.updateMatrix();
      g.setMatrixAt(k, DUMMY.matrix);
      k += 1;
    }
    for (const z of GRID_LINES_Z) {
      DUMMY.position.set(0, 0.012, z);
      DUMMY.rotation.set(-Math.PI / 2, 0, 0);
      DUMMY.scale.set(15.6, 0.02, 1);
      DUMMY.updateMatrix();
      g.setMatrixAt(k, DUMMY.matrix);
      k += 1;
    }
    r.instanceMatrix.needsUpdate = true;
    l.instanceMatrix.needsUpdate = true;
    g.instanceMatrix.needsUpdate = true;
    if (l.instanceColor) l.instanceColor.needsUpdate = true;
  }, []);

  const tick = useRef(0);
  useFrame((_, dt) => {
    if (!active || reducedMotion) return;
    const t = HOLO_TIME.value;
    const p = pulses.current;
    if (p) {
      p.children.forEach((child, i) => {
        child.position.z = -(((t * 2.4 + i * 3.7) % 24) + 0);
      });
    }
    tick.current += dt;
    const l = leds.current;
    if (!l || tick.current < 0.18) return;
    tick.current = 0;
    for (let n = 0; n < 6; n += 1) {
      const i = Math.floor(Math.random() * ledCount);
      const on = Math.random() > 0.35;
      l.setColorAt(i, on ? (i % 5 === 0 ? LED_AMBER : LED_ON) : LED_OFF);
    }
    if (l.instanceColor) l.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={racks} args={[BOX, GRAPHITE, RACKS.length]} />
      <instancedMesh ref={leds} args={[BOX, glow('#ffffff', 1), ledCount]} />
      <instancedMesh ref={grid} args={[PLANE, haze(ACCENT, lite ? 0.12 : 0.18), gridCount]} />
      {/* ceiling data lines running toward the gate */}
      {DATA_X.map((x) => (
        <mesh key={x} geometry={BOX} material={glow('#3b4790', 1)} position={[x, 6.85, -12]} scale={[0.02, 0.02, 24]} />
      ))}
      <group ref={pulses}>
        {DATA_X.map((x, i) => (
          <mesh key={x} geometry={BOX} material={glow(ACCENT, 3)} position={[x, 6.84, -2 - i * 5]} scale={[0.04, 0.04, 0.8]} />
        ))}
      </group>
    </group>
  );
}

/** The four pieces of the technology room, by slot, plus the server-hall dressing. */
export const technologyArt: TopicArt = {
  pieces: [Smartphone, DeepLearning, AlphaFold, GenerativeAI],
  Decor,
};
