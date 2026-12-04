'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import {
  CircleGeometry,
  CylinderGeometry,
  LatheGeometry,
  SphereGeometry,
  TetrahedronGeometry,
  TorusGeometry,
  Vector2,
  type Group,
  type InstancedMesh,
  type Mesh,
} from 'three';
import type { ExhibitArtProps } from '../../../contracts';
import { HOLO_TIME, HoloBeam, HoloPanel, HoloRing, holoMaterial } from '../../../kit/hologram';
import { BOX, CYLINDER, glow, metal } from '../../../kit/materials';
import {
  BRASS,
  DARK_METAL,
  DUMMY,
  EmptyMounts,
  Flicker,
  GOLD,
  LabelLight,
  PALE_STONE,
  SHADOW_STONE,
  STAINED_GLASS,
  VINYL_BLACK,
  WALNUT,
  ghostMaterial,
  useBoost,
} from './shared';

/* ───────────────────────── 0 · Music without owning it ───────────────────────── */

const VINYL = new CylinderGeometry(0.37, 0.37, 0.012, 64);
const VINYL_LITE = new CylinderGeometry(0.37, 0.37, 0.012, 28);
const GROOVE = new TorusGeometry(1, 0.0035, 4, 64);
const SHARD = new TetrahedronGeometry(0.04);
const SHARDS = 16;
const PLATTER_X = -0.1;

/**
 * A turntable whose record comes apart at the rim: black shards lift off the spinning vinyl and turn
 * into light as they rise, with rings of sound climbing above. Stood in front of, it spins up.
 */
export function TurntablePiece({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const platter = useRef<Group>(null);
  const black = useRef<InstancedMesh>(null);
  const light = useRef<InstancedMesh>(null);
  const rings = useRef<(Group | null)[]>([]);
  const boost = useBoost(active, reducedMotion);
  const spin = useRef(0);
  const lite = quality === 'lite';

  useFrame((_, delta) => {
    if (erased) return;
    const speed = 1 + boost.current.value * 2.2;
    if (!reducedMotion && HOLO_TIME.value > 0) spin.current += Math.min(delta, 0.1) * speed * 0.9;
    const t = HOLO_TIME.value * (0.5 + boost.current.value * 0.6);
    if (platter.current) platter.current.rotation.y = spin.current;
    const blackMesh = black.current;
    const lightMesh = light.current;
    for (let index = 0; index < SHARDS; index += 1) {
      const phase = (t * 0.12 + index / SHARDS) % 1;
      const angle = index * 2.399 + spin.current * 0.25;
      if (blackMesh) {
        const radius = 0.36 - phase * 0.06;
        DUMMY.position.set(PLATTER_X + Math.cos(angle) * radius, 0.2 + phase * 0.42, Math.sin(angle) * radius);
        DUMMY.rotation.set(phase * 6 + index, angle, phase * 4);
        const size = 1 - phase * 0.7;
        DUMMY.scale.set(size, size, size);
        DUMMY.updateMatrix();
        blackMesh.setMatrixAt(index, DUMMY.matrix);
      }
      if (lightMesh) {
        const radius = 0.3 - phase * 0.18;
        const turn = angle + phase * 2.5;
        DUMMY.position.set(PLATTER_X + Math.cos(turn) * radius, 0.58 + phase * 1.25, Math.sin(turn) * radius);
        DUMMY.rotation.set(phase * 5, turn, index);
        const size = 0.5 + (1 - phase) * 0.6;
        DUMMY.scale.set(size, size, size);
        DUMMY.updateMatrix();
        lightMesh.setMatrixAt(index, DUMMY.matrix);
      }
    }
    if (blackMesh) blackMesh.instanceMatrix.needsUpdate = true;
    if (lightMesh) lightMesh.instanceMatrix.needsUpdate = true;
    rings.current.forEach((ring, index) => {
      if (!ring) return;
      const phase = (t * 0.18 + index / 4) % 1;
      ring.position.y = 0.45 + phase * 1.45;
      const scale = 0.18 + phase * 0.42;
      ring.scale.set(scale, scale, scale);
    });
  });

  if (erased) {
    return (
      <group>
        <EmptyMounts pins={[[-0.4, 0.3], [0.4, 0.3], [-0.4, -0.3], [0.4, -0.3]]} />
        <Flicker seed={0.4}>
          <mesh geometry={BOX} material={ghostMaterial()} position={[0, 0.1, 0]} scale={[1.15, 0.14, 0.85]} />
          <HoloRing radius={0.37} at={[PLATTER_X, 0.19, 0]} color="#9aa0aa" opacity={0.3} />
        </Flicker>
        <LabelLight accent={accent} erased />
      </group>
    );
  }

  return (
    <group>
      {/* Deck */}
      <mesh geometry={BOX} material={WALNUT} position={[0, 0.08, 0]} scale={[1.15, 0.16, 0.85]} castShadow />
      <mesh geometry={BOX} material={DARK_METAL} position={[0, 0.162, 0]} scale={[1.1, 0.006, 0.8]} />
      {/* Platter and record */}
      <mesh geometry={CYLINDER} material={metal('#b9bcc4')} position={[PLATTER_X, 0.18, 0]} scale={[0.39, 0.03, 0.39]} />
      <group ref={platter} position={[PLATTER_X, 0.2, 0]}>
        <mesh geometry={lite ? VINYL_LITE : VINYL} material={VINYL_BLACK} />
        <mesh geometry={GROOVE} material={DARK_METAL} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.007, 0]} scale={[0.3, 0.3, 0.3]} />
        <mesh geometry={GROOVE} material={DARK_METAL} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.007, 0]} scale={[0.22, 0.22, 0.22]} />
        <mesh geometry={CYLINDER} material={glow(accent, 1.2)} position={[0, 0.008, 0]} scale={[0.11, 0.004, 0.11]} />
        <mesh geometry={BOX} material={glow('#ffffff', 1.5)} position={[0.07, 0.011, 0]} scale={[0.03, 0.002, 0.01]} />
      </group>
      {/* Tonearm */}
      <mesh geometry={CYLINDER} material={BRASS} position={[0.4, 0.22, -0.26]} scale={[0.05, 0.1, 0.05]} />
      <mesh geometry={BOX} material={metal('#d8d8dc')} position={[0.3, 0.27, -0.02]} rotation={[0, 0.42, 0]} scale={[0.018, 0.018, 0.52]} />
      <mesh geometry={BOX} material={DARK_METAL} position={[0.2, 0.25, 0.21]} rotation={[0, 0.42, 0]} scale={[0.05, 0.03, 0.07]} />
      <mesh geometry={CYLINDER} material={DARK_METAL} position={[0.4, 0.27, -0.4]} rotation={[Math.PI / 2, 0, 0]} scale={[0.04, 0.08, 0.04]} />
      {/* Dissolving record: vinyl shards that become light */}
      <instancedMesh ref={black} args={[SHARD, VINYL_BLACK, SHARDS]} frustumCulled={false} />
      <instancedMesh ref={light} args={[SHARD, holoMaterial(accent, 0.75), SHARDS]} frustumCulled={false} />
      {[0, 1, 2, 3].map((index) => (
        <group
          key={index}
          ref={(node) => {
            rings.current[index] = node;
          }}
          position={[PLATTER_X, 0.45 + index * 0.35, 0]}
        >
          <HoloRing radius={1} at={[0, 0, 0]} color={accent} opacity={0.7} />
        </group>
      ))}
      {lite ? null : <HoloBeam radius={0.34} height={1.9} at={[PLATTER_X, 0.2, 0]} color={accent} opacity={0.08} />}
      <LabelLight accent={accent} erased={false} />
    </group>
  );
}

/* ───────────────────────── 1 · The world's museums go online ───────────────────────── */

const FRAME_W = 1.0;
const FRAME_H = 1.25;
const FRAME_Y = 1.12;
const CORRIDOR = 5;
const KNOB = new SphereGeometry(1, 16, 10);

function Rect({ w, h, t, material }: { w: number; h: number; t: number; material: ExhibitArtMaterial }) {
  return (
    <group>
      <mesh geometry={BOX} material={material} position={[0, h / 2, 0]} scale={[w + t, t, t]} />
      <mesh geometry={BOX} material={material} position={[0, -h / 2, 0]} scale={[w + t, t, t]} />
      <mesh geometry={BOX} material={material} position={[-w / 2, 0, 0]} scale={[t, h, t]} />
      <mesh geometry={BOX} material={material} position={[w / 2, 0, 0]} scale={[t, h, t]} />
    </group>
  );
}
type ExhibitArtMaterial = ReturnType<typeof holoMaterial> | ReturnType<typeof metal>;

/**
 * A gilded frame on an easel, empty of canvas: through it a corridor of galleries keeps coming
 * toward the visitor. Stood in front of, the walk speeds up and the far end lights.
 */
export function FramePiece({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const frames = useRef<(Group | null)[]>([]);
  const boost = useBoost(active, reducedMotion);
  const lite = quality === 'lite';

  useFrame(() => {
    if (erased) return;
    const t = HOLO_TIME.value * (0.12 + boost.current.value * 0.16);
    frames.current.forEach((frame, index) => {
      if (!frame) return;
      const phase = (t + index / CORRIDOR) % 1;
      frame.position.z = -0.75 + phase * 0.72;
      const scale = 0.55 + phase * 0.42;
      frame.scale.set(scale, scale, 1);
    });
  });

  const easel = (
    <group>
      <mesh geometry={BOX} material={WALNUT} position={[-0.32, 0.55, -0.12]} rotation={[0.12, 0, 0.1]} scale={[0.05, 1.15, 0.05]} />
      <mesh geometry={BOX} material={WALNUT} position={[0.32, 0.55, -0.12]} rotation={[0.12, 0, -0.1]} scale={[0.05, 1.15, 0.05]} />
      <mesh geometry={BOX} material={WALNUT} position={[0, 0.58, -0.5]} rotation={[-0.55, 0, 0]} scale={[0.05, 1.25, 0.05]} />
      <mesh geometry={BOX} material={BRASS} position={[0, 0.47, 0.02]} scale={[0.86, 0.04, 0.12]} />
    </group>
  );

  if (erased) {
    return (
      <group>
        <EmptyMounts pins={[[-0.3, 0], [0.3, 0]]} />
        {easel}
        <Flicker seed={1.3}>
          <group position={[0, FRAME_Y, 0]}>
            <Rect w={FRAME_W} h={FRAME_H} t={0.08} material={ghostMaterial()} />
          </group>
        </Flicker>
        <LabelLight accent={accent} erased />
      </group>
    );
  }

  const holo = holoMaterial(accent, 0.6);
  return (
    <group>
      {easel}
      <group position={[0, FRAME_Y, 0]}>
        {/* Gilded frame: outer moulding, inner liner, corner rosettes */}
        <Rect w={FRAME_W} h={FRAME_H} t={0.12} material={GOLD} />
        <group position={[0, 0, 0.03]}>
          <Rect w={FRAME_W - 0.16} h={FRAME_H - 0.16} t={0.035} material={metal('#a8813a')} />
        </group>
        {[
          [-1, -1],
          [-1, 1],
          [1, -1],
          [1, 1],
        ].map(([x, y]) => (
          <mesh key={`${x}${y}`} geometry={KNOB} material={GOLD} position={[(x * FRAME_W) / 2, (y * FRAME_H) / 2, 0.07]} scale={[0.07, 0.07, 0.04]} />
        ))}
        <mesh geometry={KNOB} material={GOLD} position={[0, FRAME_H / 2 + 0.07, 0.03]} scale={[0.12, 0.06, 0.04]} />
        {/* The window: a gallery corridor walking toward the visitor */}
        <HoloPanel size={[FRAME_W - 0.2, FRAME_H - 0.2]} at={[0, 0, -0.78]} color={accent} opacity={active ? 0.5 : 0.28} />
        <mesh geometry={BOX} material={glow('#ffe9f6', active ? 2.2 : 1.2)} position={[0, -0.1, -0.79]} scale={[0.12, 0.3, 0.01]} />
        {Array.from({ length: lite ? 3 : CORRIDOR }, (_, index) => (
          <group
            key={index}
            ref={(node) => {
              frames.current[index] = node;
            }}
            position={[0, 0, -0.75 + index * 0.15]}
          >
            <Rect w={FRAME_W - 0.22} h={FRAME_H - 0.22} t={0.012} material={holo} />
            <mesh geometry={BOX} material={holo} position={[-0.3, 0.05, 0]} scale={[0.12, 0.16, 0.005]} />
            <mesh geometry={BOX} material={holo} position={[0.3, 0.05, 0]} scale={[0.12, 0.16, 0.005]} />
          </group>
        ))}
        {/* Converging floor lines of the corridor */}
        <mesh geometry={BOX} material={holo} position={[-0.2, -0.5, -0.39]} rotation={[0, -0.35, 0]} scale={[0.008, 0.008, 0.8]} />
        <mesh geometry={BOX} material={holo} position={[0.2, -0.5, -0.39]} rotation={[0, 0.35, 0]} scale={[0.008, 0.008, 0.8]} />
      </group>
      <LabelLight accent={accent} erased={false} />
    </group>
  );
}

/* ───────────────────────── 2 · A film in Korean wins Best Picture ───────────────────────── */

const STATUE_PROFILE = [
  [0, 0],
  [0.075, 0],
  [0.075, 0.04],
  [0.05, 0.07],
  [0.038, 0.2],
  [0.045, 0.34],
  [0.06, 0.46],
  [0.072, 0.56],
  [0.068, 0.62],
  [0.04, 0.66],
  [0.028, 0.68],
  [0.04, 0.71],
  [0.042, 0.76],
  [0.03, 0.8],
  [0, 0.81],
].map(([x, y]) => new Vector2(x, y));
const STATUE = new LatheGeometry(STATUE_PROFILE, 28);
const STATUE_LITE = new LatheGeometry(STATUE_PROFILE, 12);
const STEP = [0.36, 0.035, 0.11] as const;
const RISING = 6;
const FALLING = 5;
const LANDING: readonly [number, number, number] = [0.45, 0.56, 0];

function Statuette({ lite }: { lite: boolean }) {
  return (
    <group position={[-0.45, 0, 0.05]}>
      <mesh geometry={CYLINDER} material={SHADOW_STONE} position={[0, 0.12, 0]} scale={[0.13, 0.24, 0.13]} />
      <mesh geometry={CYLINDER} material={GOLD} position={[0, 0.25, 0]} scale={[0.1, 0.02, 0.1]} />
      <mesh geometry={lite ? STATUE_LITE : STATUE} material={GOLD} position={[0, 0.26, 0]} scale={[1.25, 1.25, 1.25]} castShadow />
      {/* Arms crossed over a sword */}
      <mesh geometry={BOX} material={GOLD} position={[0, 0.83, 0.07]} scale={[0.11, 0.035, 0.04]} />
      <mesh geometry={BOX} material={GOLD} position={[0, 0.72, 0.085]} scale={[0.016, 0.42, 0.016]} />
    </group>
  );
}

/**
 * A golden statuette beside a staircase of light that splits at a landing: one flight climbs and
 * glows, the other sinks into shadow. Stood in front of, the climbing steps light one after another.
 */
export function StatuettePiece({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const steps = useRef<(Mesh | null)[]>([]);
  const halo = useRef<Group>(null);
  const boost = useBoost(active, reducedMotion);
  const lite = quality === 'lite';
  const bright = glow(accent, 2.4);
  const dim = glow(accent, 0.7);

  useFrame(() => {
    if (erased) return;
    const t = HOLO_TIME.value;
    const lit = boost.current.value > 0.5 ? Math.floor(t * 3) % (RISING + 2) : RISING;
    steps.current.forEach((step, index) => {
      if (step) step.material = index <= lit ? bright : dim;
    });
    if (halo.current) halo.current.rotation.y = t * 0.4;
  });

  if (erased) {
    return (
      <group>
        <EmptyMounts pins={[[-0.45, 0.05], [0.45, 0]]} />
        <Flicker seed={2.2}>
          <mesh geometry={STATUE_LITE} material={ghostMaterial()} position={[-0.45, 0.26, 0.05]} scale={[1.25, 1.25, 1.25]} />
          <mesh geometry={BOX} material={ghostMaterial()} position={LANDING} scale={[0.36, 0.035, 0.36]} />
        </Flicker>
        <LabelLight accent={accent} erased />
      </group>
    );
  }

  return (
    <group>
      <Statuette lite={lite} />
      <group ref={halo} position={[-0.45, 1.3, 0.05]}>
        <HoloRing radius={0.2} at={[0, 0, 0]} color={accent} tilt={0.25} opacity={active ? 0.9 : 0.5} />
      </group>
      {/* Shared flight from the floor to the landing */}
      {Array.from({ length: 5 }, (_, index) => (
        <mesh key={`up${index}`} geometry={BOX} material={SHADOW_STONE} position={[0.02 + index * 0.085, 0.08 + index * 0.1, 0]} scale={[0.085, 0.035, 0.36]} />
      ))}
      <mesh geometry={BOX} material={metal('#3a2d36')} position={LANDING} scale={[0.36, 0.04, 0.36]} />
      <mesh geometry={BOX} material={glow(accent, 1.6)} position={[LANDING[0], LANDING[1] + 0.022, LANDING[2]]} scale={[0.34, 0.004, 0.004]} />
      {/* The flight that rises into light, toward the back */}
      {Array.from({ length: RISING }, (_, index) => (
        <mesh
          key={`rise${index}`}
          ref={(node) => {
            steps.current[index] = node;
          }}
          geometry={BOX}
          material={bright}
          position={[LANDING[0], LANDING[1] + 0.11 * (index + 1), -0.14 - index * 0.11]}
          scale={STEP}
        />
      ))}
      {/* The flight that sinks into shadow, toward the visitor */}
      {Array.from({ length: FALLING }, (_, index) => (
        <mesh
          key={`fall${index}`}
          geometry={BOX}
          material={SHADOW_STONE}
          position={[LANDING[0], LANDING[1] - 0.1 * (index + 1), 0.14 + index * 0.11]}
          scale={STEP}
        />
      ))}
      {lite ? null : <HoloBeam radius={0.22} height={0.9} at={[LANDING[0], 1.25, -0.72]} color={accent} opacity={0.12} />}
      <HoloPanel size={[1.3, 0.55]} at={[0, 1.75, -0.8]} color={accent} opacity={active ? 0.32 : 0.16} />
      <LabelLight accent={accent} erased={false} />
    </group>
  );
}

/* ───────────────────────── 3 · Notre-Dame, rebuilt with its twin ───────────────────────── */

const ROSE_R = 0.72;
const ROSE_Y = 1.22;
const HALF_RIM = new TorusGeometry(ROSE_R, 0.06, 10, 40, Math.PI);
const HALF_INNER = new TorusGeometry(0.26, 0.035, 8, 24, Math.PI);
const PETAL = new TorusGeometry(0.11, 0.018, 6, 24);
const HALF_PANE = new CircleGeometry(ROSE_R, 40, Math.PI / 2, Math.PI);
const SPOKES = 6;

/** One half of the rose window. side −1 = left (stone), +1 = right (wireframe light). */
function RoseHalf({ side, material, pane }: { side: -1 | 1; material: ExhibitArtMaterial; pane: boolean }) {
  return (
    <group rotation={[0, 0, side < 0 ? 0 : Math.PI]}>
      <mesh geometry={HALF_RIM} material={material} rotation={[0, 0, Math.PI / 2]} />
      <mesh geometry={HALF_INNER} material={material} rotation={[0, 0, Math.PI / 2]} />
      {pane ? <mesh geometry={HALF_PANE} material={STAINED_GLASS} position={[0, 0, -0.03]} /> : null}
      {Array.from({ length: SPOKES + 1 }, (_, index) => {
        const angle = Math.PI / 2 + (index / SPOKES) * Math.PI;
        const mid = (0.26 + ROSE_R) / 2;
        return (
          <mesh
            key={`s${index}`}
            geometry={BOX}
            material={material}
            position={[Math.cos(angle) * mid, Math.sin(angle) * mid, 0]}
            rotation={[0, 0, angle]}
            scale={[ROSE_R - 0.26, 0.03, 0.04]}
          />
        );
      })}
      {Array.from({ length: SPOKES }, (_, index) => {
        const angle = Math.PI / 2 + ((index + 0.5) / SPOKES) * Math.PI;
        return <mesh key={`p${index}`} geometry={PETAL} material={material} position={[Math.cos(angle) * 0.5, Math.sin(angle) * 0.5, 0.01]} />;
      })}
    </group>
  );
}

/**
 * A cathedral rose window, half carved stone and half its digital twin in light, joined by a bright
 * seam. A scan keeps rebuilding the light half; stood in front of, it sweeps fast and the seam flares.
 */
export function RoseWindowPiece({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const scan = useRef<Group>(null);
  const boost = useBoost(active, reducedMotion);
  const lite = quality === 'lite';

  useFrame(() => {
    if (erased || !scan.current) return;
    const t = HOLO_TIME.value * (0.25 + boost.current.value * 0.5);
    const phase = (t % 1) * 2 - 1;
    scan.current.position.y = ROSE_Y + phase * ROSE_R;
    scan.current.scale.x = Math.sqrt(Math.max(0, 1 - phase * phase)) * ROSE_R;
  });

  const pedestal = (
    <group>
      <mesh geometry={BOX} material={PALE_STONE} position={[0, 0.06, 0]} scale={[1.0, 0.12, 0.34]} />
      <mesh geometry={BOX} material={PALE_STONE} position={[-0.42, 0.3, 0]} scale={[0.1, 0.4, 0.14]} />
      <mesh geometry={BOX} material={PALE_STONE} position={[0.42, 0.3, 0]} scale={[0.1, 0.4, 0.14]} />
    </group>
  );

  if (erased) {
    return (
      <group>
        <EmptyMounts pins={[[-0.42, 0], [0.42, 0]]} />
        <Flicker seed={3.1}>
          <group position={[0, ROSE_Y, 0]}>
            <RoseHalf side={-1} material={ghostMaterial()} pane={false} />
            <RoseHalf side={1} material={ghostMaterial()} pane={false} />
          </group>
        </Flicker>
        <LabelLight accent={accent} erased />
      </group>
    );
  }

  return (
    <group>
      {pedestal}
      <group position={[0, ROSE_Y, 0]}>
        <RoseHalf side={-1} material={PALE_STONE} pane={!lite} />
        <RoseHalf side={1} material={holoMaterial(accent, 0.8)} pane={false} />
        <mesh geometry={CYLINDER} material={glow('#ffd6ec', 1.8)} rotation={[Math.PI / 2, 0, 0]} scale={[0.1, 0.03, 0.1]} />
        <mesh geometry={BOX} material={glow(active ? '#ffffff' : accent, active ? 3 : 2)} scale={[0.018, ROSE_R * 2 + 0.16, 0.05]} />
      </group>
      <group ref={scan} position={[0, ROSE_Y, 0.05]}>
        <mesh geometry={BOX} material={glow(accent, 1.4)} position={[0.5, 0, 0]} scale={[1, 0.008, 0.008]} />
      </group>
      {lite ? null : <HoloPanel size={[0.7, 1.5]} at={[0.38, ROSE_Y, -0.08]} color={accent} opacity={0.12} />}
      <LabelLight accent={accent} erased={false} />
    </group>
  );
}
