'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { CylinderGeometry, MeshStandardMaterial, SphereGeometry, type Group, type InstancedMesh } from 'three';
import type { RoomProps } from '../../../contracts';
import { HOLO_TIME } from '../../../kit/hologram';
import { BOX, CONE, DISC, PLANE, glow, haze } from '../../../kit/materials';
import { TOPIC_ROOM_SIZE } from '../../../layout';
import { ROOM_THEMES } from '../../../theme';
import { Instanced, type Transform } from './shared';

const ACCENT = ROOM_THEMES.culture.accent;
const TRIM = ROOM_THEMES.culture.trim;
const DEPTH = TOPIC_ROOM_SIZE.depth;
const HALF_W = TOPIC_ROOM_SIZE.width / 2;
const GATE_Z = -DEPTH + 0.32;

const VELVET = new MeshStandardMaterial({ color: '#5c0d2f', roughness: 0.88, metalness: 0.04 });
const FILM = new MeshStandardMaterial({ color: '#0c0709', roughness: 0.45, metalness: 0.3 });
const PLEAT = new CylinderGeometry(1, 1, 1, 10, 1, true);
const BULB = new SphereGeometry(1, 10, 8);

function curtainPleats(lite: boolean): Transform[] {
  const out: Transform[] = [];
  const per = lite ? 6 : 10;
  for (const side of [-1, 1]) {
    for (let index = 0; index < per; index += 1) {
      const x = side * (2.05 + (index / (per - 1)) * 1.7);
      const wobble = Math.sin(index * 2.3) * 0.03;
      out.push({ p: [x, 2.95, GATE_Z + 0.12 + wobble], s: [0.11, 5.9, 0.09 + Math.abs(wobble)] });
    }
  }
  return out;
}

/** Marquee bulbs around the gate, split in two sets that chase each other. */
function marquee(set: 0 | 1): Transform[] {
  const out: Transform[] = [];
  const top = 4.25;
  const x = 1.85;
  let index = 0;
  const push = (px: number, py: number) => {
    if (index % 2 === set) out.push({ p: [px, py, GATE_Z + 0.22], s: [0.055, 0.055, 0.055] });
    index += 1;
  };
  for (let y = 0.35; y < top; y += 0.26) push(-x, y);
  for (let px = -x; px <= x + 0.01; px += 0.26) push(px, top);
  for (let y = top - 0.26; y > 0.3; y -= 0.26) push(x, y);
  return out;
}

const FRAME_STEP = 0.72;
const STRIP_START = -2.2;
const STRIP_LEN = 19.6;
const STRIP_Y = 5.05;

function filmFrames(): Transform[] {
  const out: Transform[] = [];
  for (let z = STRIP_START - 0.4; z > STRIP_START - STRIP_LEN + 0.4; z -= FRAME_STEP) {
    out.push({ p: [-HALF_W + 0.06, STRIP_Y, z], s: [0.56, 0.4, 1], r: [0, Math.PI / 2, 0] });
  }
  return out;
}

function sprockets(lite: boolean): Transform[] {
  const out: Transform[] = [];
  const step = lite ? 0.36 : 0.18;
  for (let z = STRIP_START - 0.15; z > STRIP_START - STRIP_LEN + 0.15; z -= step) {
    for (const dy of [-0.29, 0.29]) out.push({ p: [-HALF_W + 0.06, STRIP_Y + dy, z], s: [0.08, 0.06, 1], r: [0, Math.PI / 2, 0] });
  }
  return out;
}

const STAVE_Y = 4.75;
const STAVE_GAP = 0.11;
const MELODY = [0, 2, 4, 5, 4, 2, 7, 6, 4, 3, 1, 2, 5, 8, 7, 5, 4, 6, 3, 2, 4, 1, 0, 2];

function staveLines(): Transform[] {
  return [0, 1, 2, 3, 4].map((line) => ({ p: [HALF_W - 0.06, STAVE_Y + line * STAVE_GAP, -12], s: [STRIP_LEN, 0.012, 0.012], r: [0, Math.PI / 2, 0] }));
}

function notes(stems: boolean): Transform[] {
  return MELODY.map((pitch, index) => {
    const z = -2.8 - index * 0.78;
    const y = STAVE_Y + pitch * (STAVE_GAP / 2);
    if (stems) return { p: [HALF_W - 0.07, y + 0.17, z - 0.07], s: [0.012, 0.34, 0.012] };
    return { p: [HALF_W - 0.07, y, z], s: [0.02, 0.05, 0.075], r: [0.4, 0, 0] };
  });
}

/** Spot cones from the fly tower: one on the gate, two over the aisle. Floor spills under each. */
const SPOTS: readonly { at: readonly [number, number]; radius: number }[] = [
  { at: [0, -22.3], radius: 1.6 },
  { at: [0, -10.8], radius: 1.1 },
  { at: [0, -4.4], radius: 0.9 },
];

/**
 * Theatre backstage: velvet curtains and a marquee of bulbs frame the gate, stage spots fall from the
 * fly tower, a film strip runs along the left wall and a music stave along the right.
 */
export function CultureDecor({ active, quality, reducedMotion }: RoomProps) {
  const lite = quality === 'lite';
  const pleats = useMemo(() => curtainPleats(lite), [lite]);
  const bulbsA = useMemo(() => marquee(0), []);
  const bulbsB = useMemo(() => marquee(1), []);
  const frames = useMemo(() => filmFrames(), []);
  const holes = useMemo(() => sprockets(lite), [lite]);
  const lines = useMemo(() => staveLines(), []);
  const heads = useMemo(() => notes(false), []);
  const stems = useMemo(() => notes(true), []);
  const setA = useRef<Group>(null);
  const setB = useRef<Group>(null);
  const strip = useRef<Group>(null);
  const on = glow('#ffd9a8', 3);
  const off = glow('#5a3a2a', 1);

  useFrame(() => {
    if (!active || reducedMotion) return;
    const t = HOLO_TIME.value;
    const phase = Math.floor(t * 2) % 2 === 0;
    setA.current?.children.forEach((child) => {
      (child as InstancedMesh).material = phase ? on : off;
    });
    setB.current?.children.forEach((child) => {
      (child as InstancedMesh).material = phase ? off : on;
    });
    if (strip.current) strip.current.position.z = -((t * 0.25) % FRAME_STEP);
  });

  return (
    <group>
      {/* Velvet curtains, valance and gold fringe framing the gate */}
      <Instanced geometry={PLEAT} material={VELVET} transforms={pleats} />
      <mesh geometry={BOX} material={VELVET} position={[0, 6.15, GATE_Z + 0.14]} scale={[7.9, 0.9, 0.24]} />
      <mesh geometry={BOX} material={glow(TRIM, 1.4)} position={[0, 5.68, GATE_Z + 0.27]} scale={[7.9, 0.05, 0.02]} />
      {/* Marquee bulbs */}
      <group ref={setA}>
        <Instanced geometry={BULB} material={on} transforms={bulbsA} />
      </group>
      <group ref={setB}>
        <Instanced geometry={BULB} material={off} transforms={bulbsB} />
      </group>
      {/* Stage spots */}
      {SPOTS.slice(0, lite ? 1 : SPOTS.length).map(({ at, radius }) => (
        <group key={at[1]} position={[at[0], 0, at[1]]}>
          <mesh geometry={CONE} material={haze(ACCENT, 0.05)} position={[0, 3.5, 0]} scale={[radius, 7, radius]} />
          <mesh geometry={DISC} material={haze('#ffd0ea', 0.08)} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[radius, radius, 1]} />
        </group>
      ))}
      {/* Film strip along the left wall */}
      <mesh geometry={BOX} material={FILM} position={[-HALF_W + 0.04, STRIP_Y, STRIP_START - STRIP_LEN / 2]} scale={[0.02, 0.72, STRIP_LEN]} />
      <group ref={strip}>
        <Instanced geometry={PLANE} material={glow(ACCENT, 0.45)} transforms={frames} />
        <Instanced geometry={PLANE} material={glow('#f3dbe9', 0.9)} transforms={holes} />
      </group>
      {/* Music stave along the right wall */}
      <Instanced geometry={BOX} material={glow(TRIM, 0.9)} transforms={lines} />
      <Instanced geometry={BULB} material={glow(ACCENT, 1.6)} transforms={heads} />
      <Instanced geometry={BOX} material={glow(ACCENT, 1.2)} transforms={stems} />
    </group>
  );
}
