'use client';

import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import {
  AdditiveBlending,
  BufferGeometry,
  CircleGeometry,
  Color,
  Float32BufferAttribute,
  LineBasicMaterial,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
  type InstancedMesh,
} from 'three';
import type { RoomProps } from '../../../contracts';
import { HOLO_TIME } from '../../../kit/hologram';
import { BOX, PLANE, stone } from '../../../kit/materials';
import { TOPIC_ROOM_SIZE } from '../../../layout';
import { seeded } from './shared';

const HALF_W = TOPIC_ROOM_SIZE.width / 2;
const DEPTH = TOPIC_ROOM_SIZE.depth;
const ACCENT = '#ff9d5c';

const m4 = new Matrix4();
const flat = new Matrix4();
const q = new Quaternion();
const v = new Vector3();
const s = new Vector3();
const UP = new Vector3(0, 1, 0);
const c = new Color();

/* ── a city at night: small warm windows high on the walls ── */

interface Win {
  pos: [number, number, number];
  yaw: number;
  color: Color;
}
const WINDOWS: Win[] = [];
{
  const rand = seeded(1789);
  const warm = ['#ffb46b', '#ffd28f', '#ff9a52', '#ffe0b0', '#f0a070'];
  const push = (x: number, y: number, z: number, yaw: number) => {
    if (rand() < 0.42) return;
    const tone = new Color(warm[Math.floor(rand() * warm.length)]).multiplyScalar(0.5 + rand() * 1.3);
    WINDOWS.push({ pos: [x, y, z], yaw, color: tone });
  };
  for (const side of [-1, 1]) {
    for (let z = -1.6; z > -DEPTH + 1.2; z -= 0.62) {
      for (let y = 3.5; y < 6.6; y += 0.5) push(side * (HALF_W - 0.06), y, z + (rand() - 0.5) * 0.08, -side * (Math.PI / 2));
    }
  }
  // The gate wall: only the outer thirds, so the gate stays readable.
  for (const side of [-1, 1]) {
    for (let x = 3.2; x < HALF_W - 0.4; x += 0.6) {
      for (let y = 3.2; y < 6.6; y += 0.5) push(side * x, y, -DEPTH + 0.06, 0);
    }
  }
}
const WINDOW_MATERIAL = new MeshBasicMaterial({ color: '#ffffff', toneMapped: false });

/* ── strings of festoon lights overhead ── */

const STRANDS = [-4.2, -8.8, -12.6, -16.8, -20.6];
const BULBS: Array<[number, number, number]> = [];
const wirePositions: number[] = [];
for (const z of STRANDS) {
  const steps = 30;
  let prev: [number, number, number] | null = null;
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const x = -HALF_W + 0.2 + u * (2 * HALF_W - 0.4);
    const y = 6.3 - Math.sin(u * Math.PI) * 0.8;
    const zz = z + Math.sin(u * Math.PI) * 0.6;
    const p: [number, number, number] = [x, y, zz];
    if (prev) wirePositions.push(...prev, ...p);
    prev = p;
    if (i % 2 === 0 && i > 0 && i < steps) BULBS.push([x, y - 0.06, zz]);
  }
}
const WIRES = new BufferGeometry();
WIRES.setAttribute('position', new Float32BufferAttribute(wirePositions, 3));
const WIRE_MATERIAL = new LineBasicMaterial({ color: '#2a1f18' });
const BULB = new SphereGeometry(0.05, 10, 8);
const BULB_MATERIAL = new MeshBasicMaterial({ color: new Color('#ffcf8a').multiplyScalar(2.4), toneMapped: false });

/* ── footprints of light converging on the gate ── */

const STEPS: Array<{ x: number; z: number; yaw: number; order: number }> = [];
function trail(fromX: number, fromZ: number, toX: number, toZ: number, startOrder: number) {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const len = Math.hypot(dx, dz);
  const n = Math.floor(len / 0.38);
  const yaw = Math.atan2(dx, dz);
  const px = dz / len;
  const pz = -dx / len;
  for (let i = 0; i < n; i += 1) {
    const u = i / n;
    const side = i % 2 === 0 ? 1 : -1;
    STEPS.push({ x: fromX + dx * u + px * side * 0.1, z: fromZ + dz * u + pz * side * 0.1, yaw, order: startOrder + i });
  }
}
trail(0, -3.6, 0, -20.6, 0);
trail(-2.3, -14.5, -0.3, -20.2, 28);
trail(2.3, -14.5, 0.3, -20.2, 28);
const FOOT = new CircleGeometry(1, 14);
const FOOT_MATERIAL = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
const FOOT_BASE = new Color(ACCENT).multiplyScalar(0.28);
const FOOT_PEAK = new Color(ACCENT).multiplyScalar(1.6);

/* ── low benches between the bays ── */

const BENCHES: Array<[number, number]> = [
  [-2.9, -10.75],
  [2.9, -10.75],
  [-2.9, -18.2],
  [2.9, -18.2],
];

export function SocietyDecor({ active, quality, reducedMotion }: RoomProps) {
  const windows = useRef<InstancedMesh>(null);
  const bulbs = useRef<InstancedMesh>(null);
  const feet = useRef<InstancedMesh>(null);
  const seats = useRef<InstancedMesh>(null);
  const legs = useRef<InstancedMesh>(null);
  const lite = quality === 'lite';

  useLayoutEffect(() => {
    const w = windows.current;
    if (w) {
      const count = lite ? Math.floor(WINDOWS.length * 0.6) : WINDOWS.length;
      for (let i = 0; i < count; i += 1) {
        const win = WINDOWS[lite ? Math.floor(i / 0.6) : i];
        q.setFromAxisAngle(UP, win.yaw);
        m4.compose(v.set(...win.pos), q, s.set(0.3, 0.38, 1));
        w.setMatrixAt(i, m4);
        w.setColorAt(i, win.color);
      }
      w.count = count;
      w.instanceMatrix.needsUpdate = true;
      if (w.instanceColor) w.instanceColor.needsUpdate = true;
    }
    const b = bulbs.current;
    if (b) {
      BULBS.forEach((p, i) => {
        m4.makeTranslation(p[0], p[1], p[2]);
        b.setMatrixAt(i, m4);
      });
      b.instanceMatrix.needsUpdate = true;
    }
    const f = feet.current;
    if (f) {
      STEPS.forEach((st, i) => {
        q.setFromAxisAngle(UP, st.yaw);
        m4.makeRotationX(-Math.PI / 2);
        flat.makeRotationFromQuaternion(q).multiply(m4);
        flat.scale(s.set(0.065, 0.13, 1));
        flat.setPosition(st.x, 0.012, st.z);
        f.setMatrixAt(i, flat);
        f.setColorAt(i, FOOT_BASE);
      });
      f.instanceMatrix.needsUpdate = true;
      if (f.instanceColor) f.instanceColor.needsUpdate = true;
    }
    const seat = seats.current;
    const leg = legs.current;
    if (seat && leg) {
      BENCHES.forEach(([x, z], i) => {
        m4.compose(v.set(x, 0.42, z), q.identity(), s.set(0.5, 0.08, 1.9));
        seat.setMatrixAt(i, m4);
        m4.compose(v.set(x, 0.19, z - 0.7), q.identity(), s.set(0.4, 0.38, 0.12));
        leg.setMatrixAt(i * 2, m4);
        m4.compose(v.set(x, 0.19, z + 0.7), q.identity(), s.set(0.4, 0.38, 0.12));
        leg.setMatrixAt(i * 2 + 1, m4);
      });
      seat.instanceMatrix.needsUpdate = true;
      leg.instanceMatrix.needsUpdate = true;
    }
  }, [lite]);

  // A slow wave of light walks the footprints toward the gate, only while the visitor is here.
  useFrame(() => {
    const f = feet.current;
    if (!f || !active || reducedMotion) return;
    const t = HOLO_TIME.value * 6;
    for (let i = 0; i < STEPS.length; i += 1) {
      const d = (((t - STEPS[i].order) % 40) + 40) % 40;
      const k = d < 6 ? 1 - d / 6 : 0;
      c.copy(FOOT_BASE).lerp(FOOT_PEAK, k);
      f.setColorAt(i, c);
    }
    if (f.instanceColor) f.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={windows} args={[PLANE, WINDOW_MATERIAL, WINDOWS.length]} frustumCulled={false} />
      <lineSegments geometry={WIRES} material={WIRE_MATERIAL} />
      <instancedMesh ref={bulbs} args={[BULB, BULB_MATERIAL, BULBS.length]} frustumCulled={false} />
      <instancedMesh ref={feet} args={[FOOT, FOOT_MATERIAL, STEPS.length]} frustumCulled={false} />
      <instancedMesh ref={seats} args={[BOX, stone('#6b4632'), BENCHES.length]} frustumCulled={false} />
      <instancedMesh ref={legs} args={[BOX, stone('#2e1e16'), BENCHES.length * 2]} frustumCulled={false} />
    </group>
  );
}
