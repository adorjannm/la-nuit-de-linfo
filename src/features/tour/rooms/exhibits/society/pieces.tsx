'use client';

import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import {
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  Matrix4,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Group,
  type InstancedMesh,
  type Mesh,
} from 'three';
import type { ExhibitArtProps } from '../../../contracts';
import { HOLO_TIME, HoloBeam, HoloPanel, HoloRing, holoMaterial } from '../../../kit/hologram';
import { BOX, CONE, CYLINDER, glass, glow, metal, stone } from '../../../kit/materials';
import { Box } from '../../../kit/prims';
import { BRASS, ErasedRemains, Mounts, seeded } from './shared';

const GHOST = '#8a8f99';
const GOLD = '#ffc45e';
const SMALL_BALL = new SphereGeometry(1, 12, 8);
const tmpMatrix = new Matrix4();

function approach(current: number, target: number, delta: number, rate: number): number {
  return current + (target - current) * Math.min(1, delta * rate);
}

/* ─────────────── 0 · M-Pesa: a basic phone, a thread of gold looping out of it ─────────────── */

const THREAD = new CatmullRomCurve3([
  new Vector3(0.1, 1.02, 0),
  new Vector3(0.22, 1.3, 0.12),
  new Vector3(0.55, 1.55, 0.05),
  new Vector3(0.62, 1.85, -0.35),
  new Vector3(0.2, 2.02, -0.6),
  new Vector3(-0.35, 1.9, -0.45),
  new Vector3(-0.55, 1.6, -0.1),
  new Vector3(-0.75, 1.75, -0.55),
  new Vector3(-0.82, 2.08, -0.85),
]);
const THREAD_TUBE = new TubeGeometry(THREAD, 140, 0.011, 6, false);
const THREAD_TUBE_LITE = new TubeGeometry(THREAD, 60, 0.011, 4, false);
const KEYS: Array<[number, number]> = [];
for (let r = 0; r < 4; r += 1) for (let c = 0; c < 3; c += 1) KEYS.push([(c - 1) * 0.085, 0.42 + r * 0.06]);
const PULSES = 3;

function MPesaPhone({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const keys = useRef<InstancedMesh>(null);
  const pulses = useRef<Array<Mesh | null>>([]);
  const glowLevel = useRef(0);
  const p = useRef(new Vector3());

  useLayoutEffect(() => {
    const mesh = keys.current;
    if (!mesh) return;
    KEYS.forEach(([x, y], i) => {
      tmpMatrix.makeScale(0.06, 0.038, 0.02).setPosition(x, y, 0.065);
      mesh.setMatrixAt(i, tmpMatrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [erased]);

  useFrame((_, delta) => {
    glowLevel.current = approach(glowLevel.current, active ? 1 : 0, delta, 2);
    const t = HOLO_TIME.value;
    const speed = 0.07 + glowLevel.current * 0.12;
    for (let i = 0; i < PULSES; i += 1) {
      const m = pulses.current[i];
      if (!m) continue;
      m.visible = i === 0 || glowLevel.current > 0.3;
      const u = reducedMotion ? 0.55 + i * 0.15 : (t * speed + i / PULSES) % 1;
      THREAD.getPointAt(u, p.current);
      m.position.copy(p.current);
    }
  });

  if (erased) {
    return (
      <ErasedRemains reducedMotion={reducedMotion}>
        <mesh geometry={BOX} material={holoMaterial(GHOST, 0.1)} position={[0, 0.64, 0.02]} rotation={[-0.14, 0, 0]} scale={[0.34, 0.68, 0.12]} />
        <mesh geometry={THREAD_TUBE_LITE} material={holoMaterial(GHOST, 0.06)} />
        {/* the empty cradle */}
        <Box size={[0.42, 0.06, 0.18]} at={[0, 0.09, 0]} material={metal(BRASS)} />
        <Box size={[0.04, 0.22, 0.04]} at={[-0.19, 0.2, -0.05]} material={metal(BRASS)} />
        <Box size={[0.04, 0.22, 0.04]} at={[0.19, 0.2, -0.05]} material={metal(BRASS)} />
      </ErasedRemains>
    );
  }

  return (
    <group>
      <Mounts lampOn accent={accent} />
      <Box size={[0.42, 0.06, 0.18]} at={[0, 0.09, 0]} material={metal(BRASS)} />
      <Box size={[0.04, 0.22, 0.04]} at={[-0.19, 0.2, -0.05]} material={metal(BRASS)} />
      <Box size={[0.04, 0.22, 0.04]} at={[0.19, 0.2, -0.05]} material={metal(BRASS)} />
      {/* the handset, a little oversized so it reads from the aisle */}
      <group position={[0, 0.12, 0.02]} rotation={[-0.14, 0, 0]}>
        <Box size={[0.34, 0.86, 0.12]} at={[0, 0.43, 0]} material={stone('#2b2d31')} />
        <Box size={[0.3, 0.26, 0.01]} at={[0, 0.66, 0.061]} material={stone('#0c0e10')} />
        <mesh geometry={BOX} material={glow(accent, 1.1)} position={[0, 0.66, 0.067]} scale={[0.25, 0.2, 0.002]} />
        <Box size={[0.2, 0.015, 0.012]} at={[0, 0.83, 0.062]} material={metal('#55585e')} />
        <mesh geometry={CYLINDER} material={stone('#1d1f22')} position={[0.11, 0.95, 0]} scale={[0.025, 0.2, 0.025]} />
        <instancedMesh ref={keys} args={[BOX, stone('#b9b3a8'), KEYS.length]} />
      </group>
      {/* the thread of money: one physical gold wire, and light running along it */}
      <mesh geometry={quality === 'lite' ? THREAD_TUBE_LITE : THREAD_TUBE} material={metal('#e6b85c')} />
      {Array.from({ length: PULSES }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            pulses.current[i] = m;
          }}
          geometry={SMALL_BALL}
          material={glow(GOLD, 3)}
          scale={0.035}
        />
      ))}
      <mesh geometry={SMALL_BALL} material={glow(GOLD, 2.4)} position={[-0.82, 2.08, -0.85]} scale={0.05} />
      <HoloRing radius={0.08} at={[-0.82, 2.08, -0.85]} color={GOLD} tilt={1.2} />
      <HoloRing radius={0.5} at={[0, 0.06, 0]} color={accent} opacity={active ? 0.9 : 0.5} />
    </group>
  );
}

/* ─────────────── 1 · A billion people: a glass sphere full of joined lights ─────────────── */

const NODE_COUNT = 150;
const NODES: Vector3[] = [];
{
  const rand = seeded(2004);
  while (NODES.length < NODE_COUNT) {
    const v = new Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);
    if (v.lengthSq() > 1) continue;
    NODES.push(v.multiplyScalar(0.5));
  }
}
function threadGeometry(fray: boolean): BufferGeometry {
  const positions: number[] = [];
  const rand = seeded(fray ? 77 : 11);
  NODES.forEach((a, i) => {
    let best = -1;
    let bestD = Infinity;
    NODES.forEach((b, j) => {
      if (j <= i) return;
      const d = a.distanceToSquared(b);
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    });
    if (best < 0) return;
    const b = NODES[best];
    if (fray) {
      // A frayed thread: it stops short and hangs loose.
      if (rand() > 0.12) return;
      const k = 0.35 + rand() * 0.25;
      positions.push(a.x, a.y, a.z, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - 0.04, a.z + (b.z - a.z) * k);
    } else {
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      if (i % 3 === 0) {
        const c = NODES[(i * 7 + 13) % NODE_COUNT];
        if (a.distanceTo(c) < 0.38) positions.push(a.x, a.y, a.z, c.x, c.y, c.z);
      }
    }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  return g;
}
const LINKS = threadGeometry(false);
const FRAYED = threadGeometry(true);
const LINK_MATERIAL = new LineBasicMaterial({ color: '#ffc08a', transparent: true, opacity: 0.55, toneMapped: false });
const FRAY_MATERIAL = new LineBasicMaterial({ color: '#8f5a45', transparent: true, opacity: 0.8, toneMapped: false });
const GLOBE = new SphereGeometry(0.6, 48, 32);
const GLOBE_LITE = new SphereGeometry(0.6, 24, 16);
const CRADLE = new TorusGeometry(0.42, 0.02, 10, 64);

function BillionNetwork({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const nodes = useRef<InstancedMesh>(null);
  const spin = useRef<Group>(null);
  const speed = useRef(0);
  const lastT = useRef(0);
  const count = quality === 'lite' ? 70 : NODE_COUNT;

  useLayoutEffect(() => {
    const mesh = nodes.current;
    if (!mesh) return;
    for (let i = 0; i < count; i += 1) {
      const s = 0.012 + (i % 5) * 0.003;
      tmpMatrix.makeScale(s, s, s).setPosition(NODES[i]);
      mesh.setMatrixAt(i, tmpMatrix);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, erased]);

  useFrame((_, delta) => {
    const g = spin.current;
    if (!g || reducedMotion) return;
    // Advance on hologram time only, so the piece is still while the room is inactive.
    const dt = Math.max(0, Math.min(0.1, HOLO_TIME.value - lastT.current));
    lastT.current = HOLO_TIME.value;
    speed.current = approach(speed.current, active ? 0.6 : 0.12, delta, 1.5);
    g.rotation.y += dt * speed.current;
    g.position.y = 1.2 + Math.sin(HOLO_TIME.value * 0.6) * 0.03;
  });

  if (erased) {
    return (
      <ErasedRemains reducedMotion={reducedMotion}>
        <mesh geometry={GLOBE_LITE} material={holoMaterial(GHOST, 0.08)} position={[0, 1.2, 0]} />
        <mesh geometry={CYLINDER} material={metal(BRASS)} position={[0, 0.3, 0]} scale={[0.05, 0.55, 0.05]} />
        <mesh geometry={CRADLE} material={metal(BRASS)} position={[0, 0.66, 0]} rotation={[Math.PI / 2, 0, 0]} />
      </ErasedRemains>
    );
  }

  return (
    <group>
      <Mounts lampOn accent={accent} />
      <mesh geometry={CYLINDER} material={metal(BRASS)} position={[0, 0.3, 0]} scale={[0.05, 0.55, 0.05]} />
      <mesh geometry={CRADLE} material={metal(BRASS)} position={[0, 0.66, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <group ref={spin} position={[0, 1.2, 0]}>
        <instancedMesh ref={nodes} args={[SMALL_BALL, glow('#ffd2a0', 2.6), NODE_COUNT]} />
        <lineSegments geometry={LINKS} material={LINK_MATERIAL} />
        <lineSegments geometry={FRAYED} material={FRAY_MATERIAL} />
        <HoloRing radius={0.7} at={[0, 0, 0]} color={accent} tilt={0.35} opacity={active ? 0.8 : 0.4} />
      </group>
      <mesh geometry={quality === 'lite' ? GLOBE_LITE : GLOBE} material={glass('#d9b49a')} position={[0, 1.2, 0]} />
      <HoloBeam radius={0.3} height={0.6} at={[0, 0.06, 0]} color={accent} opacity={active ? 0.18 : 0.1} />
    </group>
  );
}

/* ─────────────── 2 · GDPR: a key held in a glass cube, a brass lock closing on it ─────────────── */

const SHACKLE = new TorusGeometry(0.085, 0.024, 12, 24, Math.PI);
const BOW = new TorusGeometry(0.075, 0.022, 12, 32);

function PrivacyKey({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const key = useRef<Group>(null);
  const shackle = useRef<Group>(null);
  const closed = useRef(0);

  useFrame((_, delta) => {
    closed.current = approach(closed.current, active ? 1 : 0, delta, 3);
    if (shackle.current) shackle.current.position.y = 0.64 + (1 - closed.current) * 0.12;
    if (key.current && !reducedMotion) {
      key.current.rotation.y = HOLO_TIME.value * 0.4;
      key.current.position.y = 0.62 + Math.sin(HOLO_TIME.value * 0.8) * 0.025;
    }
  });

  if (erased) {
    return (
      <ErasedRemains reducedMotion={reducedMotion}>
        <mesh geometry={BOX} material={holoMaterial(GHOST, 0.08)} position={[0, 0.5, 0]} scale={[0.78, 0.78, 0.78]} />
        <Box size={[0.86, 0.06, 0.86]} at={[0, 0.08, 0]} material={metal(BRASS)} />
        <Box size={[0.04, 0.3, 0.04]} at={[0.58, 0.3, 0]} material={metal('#6b5a44')} />
      </ErasedRemains>
    );
  }

  const lite = quality === 'lite';
  return (
    <group>
      <Mounts lampOn accent={accent} />
      <Box size={[0.86, 0.06, 0.86]} at={[0, 0.08, 0]} material={metal(BRASS)} />
      {/* the case: edges in brass, panes of glass (one box in lite) */}
      {lite ? null : (
        <group>
          {[-0.39, 0.39].map((x) =>
            [-0.39, 0.39].map((z) => <Box key={`${x}${z}`} size={[0.025, 0.78, 0.025]} at={[x, 0.5, z]} material={metal(BRASS)} />),
          )}
          <Box size={[0.8, 0.025, 0.8]} at={[0, 0.89, 0]} material={metal(BRASS)} />
        </group>
      )}
      <mesh geometry={BOX} material={glass('#c7d3dc')} position={[0, 0.5, 0]} scale={[0.78, 0.78, 0.78]} />
      {/* the key */}
      <group ref={key} position={[0, 0.62, 0]}>
        <mesh geometry={BOW} material={glow(GOLD, active ? 2.6 : 1.7)} position={[0, 0.1, 0]} />
        <Box size={[0.03, 0.26, 0.03]} at={[0, -0.08, 0]} material={glow(GOLD, active ? 2.6 : 1.7)} />
        <Box size={[0.07, 0.03, 0.03]} at={[0.045, -0.17, 0]} material={glow(GOLD, active ? 2.6 : 1.7)} />
        <Box size={[0.05, 0.03, 0.03]} at={[0.035, -0.11, 0]} material={glow(GOLD, active ? 2.6 : 1.7)} />
      </group>
      {/* the lock on the right flank */}
      <group position={[0.58, 0, 0]}>
        <Box size={[0.04, 0.3, 0.04]} at={[0, 0.3, 0]} material={metal('#6b5a44')} />
        <Box size={[0.24, 0.26, 0.13]} at={[0, 0.55, 0]} material={metal('#b8924f')} />
        <mesh geometry={CYLINDER} material={stone('#120b08')} position={[0, 0.52, 0.066]} rotation={[Math.PI / 2, 0, 0]} scale={[0.025, 0.01, 0.025]} />
        <group ref={shackle} position={[0, 0.76, 0]}>
          <mesh geometry={SHACKLE} material={metal('#d8d2c4')} position={[0, 0.06, 0]} />
          <Box size={[0.048, 0.08, 0.048]} at={[-0.085, 0.02, 0]} material={metal('#d8d2c4')} />
          <Box size={[0.048, 0.08, 0.048]} at={[0.085, 0.02, 0]} material={metal('#d8d2c4')} />
        </group>
      </group>
      <HoloRing radius={0.6} at={[0, 0.5, 0]} color={accent} tilt={0.2} opacity={active ? 0.9 : 0.45} />
      <HoloPanel size={[0.5, 0.32]} at={[-0.5, 1.25, -0.2]} rotation={[0, 0.4, 0]} color={accent} opacity={active ? 0.35 : 0.18} />
      <HoloPanel size={[0.36, 0.22]} at={[0.35, 1.4, -0.35]} rotation={[0, -0.3, 0]} color={accent} opacity={active ? 0.28 : 0.12} />
    </group>
  );
}

/* ─────────────── 3 · Remote work: a desk and lamp floating in a window, the office dissolving ─────────────── */

const ARM = new CylinderGeometry(0.012, 0.012, 1, 8);

function RemoteDesk({ accent, erased, active, reducedMotion }: ExhibitArtProps) {
  const desk = useRef<Group>(null);
  const lamp = useRef(0);
  const bulb = useRef<Mesh>(null);

  useFrame((_, delta) => {
    lamp.current = approach(lamp.current, active ? 1 : 0.35, delta, 2.5);
    if (bulb.current) bulb.current.scale.setScalar(0.03 + lamp.current * 0.02);
    if (desk.current && !reducedMotion) {
      const t = HOLO_TIME.value;
      desk.current.position.y = 0.95 + Math.sin(t * 0.7) * 0.04;
      desk.current.rotation.y = Math.sin(t * 0.3) * 0.12;
    }
  });

  const frame = metal('#3a2c22');
  const strip = glow(accent, 1.3);
  const frameParts = (
    <group>
      <Box size={[1.3, 0.06, 0.08]} at={[0, 1.95, -0.2]} material={frame} />
      <Box size={[1.3, 0.06, 0.08]} at={[0, 0.35, -0.2]} material={frame} />
      <Box size={[0.06, 1.66, 0.08]} at={[-0.62, 1.15, -0.2]} material={frame} />
      <Box size={[0.06, 1.66, 0.08]} at={[0.62, 1.15, -0.2]} material={frame} />
    </group>
  );

  if (erased) {
    return (
      <ErasedRemains reducedMotion={reducedMotion}>
        {frameParts}
        <mesh geometry={BOX} material={holoMaterial(GHOST, 0.08)} position={[0, 0.9, 0]} scale={[0.66, 0.36, 0.36]} />
        <Box size={[0.06, 0.3, 0.06]} at={[0, 0.2, -0.2]} material={metal(BRASS)} />
      </ErasedRemains>
    );
  }

  return (
    <group>
      <Mounts lampOn accent={accent} />
      <Box size={[0.06, 0.3, 0.06]} at={[0, 0.2, -0.2]} material={metal(BRASS)} />
      {frameParts}
      {/* lit window edges */}
      <Box size={[1.18, 0.015, 0.01]} at={[0, 1.91, -0.15]} material={strip} />
      <Box size={[1.18, 0.015, 0.01]} at={[0, 0.39, -0.15]} material={strip} />
      <Box size={[0.015, 1.5, 0.01]} at={[-0.58, 1.15, -0.15]} material={strip} />
      <Box size={[0.015, 1.5, 0.01]} at={[0.58, 1.15, -0.15]} material={strip} />
      {/* the office, dissolving into light around it */}
      <HoloPanel size={[1.15, 1.5]} at={[0, 1.15, -0.32]} color={accent} opacity={0.12} />
      <HoloPanel size={[0.7, 1.2]} at={[-0.8, 1.1, 0.05]} rotation={[0, 1.1, 0]} color={accent} opacity={active ? 0.06 : 0.14} />
      <HoloPanel size={[0.7, 1.2]} at={[0.8, 1.1, 0.05]} rotation={[0, -1.1, 0]} color={accent} opacity={active ? 0.06 : 0.14} />
      {/* the desk and lamp */}
      <group ref={desk} position={[0, 0.95, 0.05]}>
        <Box size={[0.66, 0.035, 0.34]} at={[0, 0, 0]} material={stone('#7a4e33')} />
        {[-0.3, 0.3].map((x) =>
          [-0.14, 0.14].map((z) => <Box key={`${x}${z}`} size={[0.025, 0.3, 0.025]} at={[x, -0.16, z]} material={metal('#2c2622')} />),
        )}
        <Box size={[0.22, 0.012, 0.15]} at={[-0.08, 0.025, 0.02]} rotation={[0, 0.2, 0]} material={stone('#1c1d20')} />
        <Box size={[0.2, 0.13, 0.01]} at={[-0.1, 0.1, -0.06]} rotation={[-0.25, 0.2, 0]} material={glow('#9fd0ff', 0.9)} />
        <mesh geometry={CYLINDER} material={metal(BRASS)} position={[0.22, 0.03, -0.06]} scale={[0.05, 0.02, 0.05]} />
        <mesh geometry={ARM} material={metal(BRASS)} position={[0.2, 0.15, -0.06]} rotation={[0, 0, 0.25]} scale={[1, 0.25, 1]} />
        <mesh geometry={ARM} material={metal(BRASS)} position={[0.12, 0.3, -0.06]} rotation={[0, 0, 1.1]} scale={[1, 0.16, 1]} />
        <mesh geometry={CONE} material={metal(BRASS)} position={[0.05, 0.27, -0.06]} scale={[0.08, 0.09, 0.08]} />
        <mesh ref={bulb} geometry={SMALL_BALL} material={glow('#ffd9a0', 3)} position={[0.05, 0.23, -0.06]} scale={0.04} />
        <mesh geometry={CONE} material={holoMaterial('#ffd9a0', active ? 0.18 : 0.08)} position={[0.03, 0.12, -0.04]} scale={[0.2, 0.2, 0.2]} />
      </group>
      <HoloRing radius={0.5} at={[0, 0.06, 0]} color={accent} opacity={active ? 0.9 : 0.45} />
    </group>
  );
}

export const SOCIETY_PIECES = [MPesaPhone, BillionNetwork, PrivacyKey, RemoteDesk] as const;
