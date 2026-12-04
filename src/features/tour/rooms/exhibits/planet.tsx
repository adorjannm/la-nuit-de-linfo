'use client';

/**
 * The Planet room ("Where we live"): four bespoke pieces and the greenhouse-at-dusk set dressing.
 * Each piece is a physical object (stone, metal, glass) plus a hologram layer in the room accent.
 * Erased pieces leave their mounts, a flickering ghost outline and a dead label light.
 * All motion reads HOLO_TIME, which only advances while the room is active and motion is allowed.
 */
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  IcosahedronGeometry,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Points,
  PointsMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Group,
  type Mesh,
} from 'three';
import type { ExhibitArtProps, RoomProps, TopicArt } from '../../contracts';
import { HOLO_TIME, HoloPanel, HoloRing, holoMaterial } from '../../kit/hologram';
import { BOX, CYLINDER, PLANE, glass, glow, haze, metal, stone } from '../../kit/materials';
import { BAYS, TOPIC_ROOM_SIZE } from '../../layout';

/* ───────────────────────────── Shared resources ───────────────────────────── */

const GHOST = '#8a8f99';
const LOSS = '#a8574d';
const BRASS = '#cdb083';
const SUN = '#ffc56b';
const TAU = Math.PI * 2;

const SPHERE = new SphereGeometry(1, 28, 18);
const SPHERE_LITE = new SphereGeometry(1, 14, 10);
const SHARD = new IcosahedronGeometry(1, 0);
const WEDGE = new SphereGeometry(0.5, 20, 18, 0, TAU / 3);
const OPEN_RING = new TorusGeometry(0.74, 0.012, 8, 72, Math.PI * 1.55);
const CRADLE = new TorusGeometry(0.58, 0.02, 8, 40, Math.PI);
const SUNBEAM = new CylinderGeometry(0.05, 0.34, 1, 20, 1, true);
const LEAF = new CircleGeometry(1, 6);
const TUFT = new IcosahedronGeometry(1, 1);

const ICE = new MeshStandardMaterial({ color: '#e6f4fa', roughness: 0.28, metalness: 0.1, flatShading: true, emissive: '#6fa9c0', emissiveIntensity: 0.4 });
const CONCRETE = new MeshStandardMaterial({ color: '#959c9e', roughness: 0.82, metalness: 0.05 });
const VOID = new MeshStandardMaterial({ color: '#070a0b', roughness: 0.9, metalness: 0 });
const OCEAN = new MeshStandardMaterial({ color: '#1d5878', roughness: 0.35, metalness: 0.3, emissive: '#0c2a3a', emissiveIntensity: 0.6 });
const PV = new MeshStandardMaterial({ color: '#0a1a3c', roughness: 0.12, metalness: 0.75 });
const WILD = new MeshStandardMaterial({ color: '#2f9e5c', roughness: 0.7, metalness: 0, emissive: '#2fbf74', emissiveIntensity: 0.55, side: DoubleSide });
const LAND = new MeshStandardMaterial({ color: '#2a363d', roughness: 0.5, metalness: 0.4, side: DoubleSide });
const LEAF_MATERIAL = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, metalness: 0, emissive: '#1c5a34', emissiveIntensity: 0.45, side: DoubleSide });
const MOSS_MATERIAL = new MeshStandardMaterial({ color: '#3f7a3c', roughness: 0.95, metalness: 0, emissive: '#1d4a22', emissiveIntensity: 0.5 });

const SUN_AT = new Vector3(-0.52, 1.56, 0.5);
const PANEL_AT = new Vector3(0.05, 0.92, 0.08);
const BEAM_MID = SUN_AT.clone().add(PANEL_AT).multiplyScalar(0.5);
const BEAM_LENGTH = SUN_AT.distanceTo(PANEL_AT);
const BEAM_TURN = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), SUN_AT.clone().sub(PANEL_AT).normalize());

/** Eases 0 → 1 while the visitor stands at the piece. With reduced motion it cuts. */
function useFocus(active: boolean, reducedMotion: boolean, apply: (k: number, t: number) => void) {
  const k = useRef(0);
  useFrame((_, delta) => {
    const goal = active ? 1 : 0;
    k.current = reducedMotion ? goal : k.current + (goal - k.current) * Math.min(1, delta * 2.2);
    apply(k.current, HOLO_TIME.value);
  });
}

/** The ghost of an erased piece: it drops out for a few frames now and then. */
function Flicker({ still, children }: { still: boolean; children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame(() => {
    if (still || !group.current) return;
    const t = HOLO_TIME.value;
    group.current.visible = Math.sin(t * 11.3) + Math.sin(t * 4.7) > -1.35;
  });
  return <group ref={group}>{children}</group>;
}

/** The lens next to the label: lit in the room accent, dead when the piece was erased. */
function LabelLight({ accent, erased }: { accent: string; erased: boolean }) {
  return (
    <group>
      <mesh geometry={CYLINDER} material={erased ? stone('#141414') : glow(accent, 2.2)} position={[0.44, 0.02, 0.46]} scale={[0.03, 0.03, 0.03]} />
      {erased ? <HoloRing radius={0.56} at={[0, 0.04, 0]} color={LOSS} opacity={0.4} /> : null}
    </group>
  );
}

/* ───────────────────────── 0 · The Svalbard Seed Vault ───────────────────────── */

const ICE_BLOCKS: readonly (readonly [number, number, number, number, number, number, number])[] = [
  [-0.46, 0.1, 0.12, 0.44, 0.3, 0.42, 0.4],
  [0.44, 0.08, 0.2, 0.42, 0.24, 0.36, 1.3],
  [0, 0.12, -0.42, 0.66, 0.4, 0.4, 2.1],
  [-0.24, 0.04, 0.56, 0.3, 0.12, 0.2, 0.7],
  [0.36, 0.22, -0.3, 0.34, 0.56, 0.3, 2.9],
  [-0.4, 0.2, -0.26, 0.3, 0.46, 0.3, 3.6],
];

function SeedVault({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const door = useRef<Group>(null);
  const seed = useRef<Group>(null);
  const halo = useRef<Group>(null);
  useFocus(active, reducedMotion, (k, t) => {
    if (door.current) door.current.rotation.y = -(0.45 + 1.15 * k);
    if (seed.current) {
      seed.current.position.set(0, 0.46 + 0.5 * k + Math.sin(t * 0.9) * 0.015, 0.4 + 0.28 * k);
      seed.current.rotation.y = t * 0.5;
    }
    if (halo.current) halo.current.scale.setScalar(0.4 + 0.6 * k);
  });
  const ice = (
    <group>
      {ICE_BLOCKS.slice(0, quality === 'lite' ? 4 : 6).map(([x, y, z, sx, sy, sz, turn]) => (
        <mesh key={turn} geometry={SHARD} material={ICE} position={[x, y, z]} rotation={[0.3, turn, 0.2]} scale={[sx, sy, sz]} />
      ))}
    </group>
  );

  if (erased) {
    return (
      <group>
        {ice}
        <mesh geometry={BOX} material={VOID} position={[0, 0.03, 0.02]} scale={[0.56, 0.06, 0.74]} />
        <Flicker still={reducedMotion}>
          <mesh geometry={BOX} material={holoMaterial(GHOST, 0.09)} position={[0, 0.75, -0.05]} rotation={[-0.12, 0, 0]} scale={[0.52, 1.5, 0.7]} />
        </Flicker>
        <LabelLight accent={accent} erased />
      </group>
    );
  }

  return (
    <group>
      {ice}
      <group position={[0, 0, -0.05]} rotation={[-0.12, 0, 0]}>
        <mesh geometry={BOX} material={CONCRETE} position={[0, 0.75, 0]} scale={[0.52, 1.5, 0.7]} />
        <mesh geometry={BOX} material={metal('#59666b')} position={[0, 1.5, 0]} scale={[0.56, 0.03, 0.74]} />
        <mesh geometry={BOX} material={VOID} position={[0, 0.44, 0.346]} scale={[0.34, 0.64, 0.02]} />
        <mesh geometry={BOX} material={glow(accent, 1.5)} position={[0, 1.14, 0.352]} scale={[0.36, 0.5, 0.012]} />
        <HoloPanel size={[0.44, 0.58]} at={[0, 1.14, 0.38]} color={accent} opacity={0.3} />
        <group ref={door} position={[-0.17, 0.44, 0.37]} rotation={[0, -0.45, 0]}>
          <mesh geometry={BOX} material={metal('#6f7d83')} position={[0.17, 0, 0]} scale={[0.34, 0.64, 0.03]} />
          <mesh geometry={BOX} material={metal(BRASS)} position={[0.29, 0, 0.022]} scale={[0.02, 0.16, 0.02]} />
        </group>
      </group>
      <group ref={seed} position={[0, 0.46, 0.4]}>
        <mesh geometry={SPHERE_LITE} material={glow('#ffd98a', 2.6)} scale={[0.034, 0.056, 0.034]} />
        <HoloRing radius={0.1} at={[0, 0, 0]} color={accent} tilt={0.5} />
        <group ref={halo} scale={0.4}>
          <HoloRing radius={0.2} at={[0, 0, 0]} color={accent} tilt={-0.6} opacity={0.6} />
          <HoloRing radius={0.3} at={[0, 0, 0]} color={accent} tilt={1.1} opacity={0.4} />
        </group>
      </group>
      <LabelLight accent={accent} erased={false} />
    </group>
  );
}

/* ───────────────────────────── 1 · The Paris Agreement ───────────────────────────── */

function ParisRing({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const lite = quality === 'lite';
  const count = lite ? 8 : 12;
  const pillars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * TAU;
        return { key: i, x: Math.sin(angle) * 0.68, z: Math.cos(angle) * 0.68, turn: angle, height: 0.95 + 0.14 * ((i * 7) % 5) };
      }),
    [count],
  );
  const cores = useRef<Group>(null);
  const globe = useRef<Group>(null);
  const crown = useRef<Group>(null);
  useFocus(active, reducedMotion, (k, t) => {
    if (cores.current) cores.current.scale.y = 0.5 + 0.5 * k;
    if (globe.current) {
      globe.current.position.y = 0.72 + 0.3 * k + Math.sin(t * 0.7) * 0.02;
      globe.current.rotation.y = t * (0.2 + 0.5 * k);
    }
    if (crown.current) crown.current.rotation.y = -t * 0.12;
  });
  const base = (
    <group>
      <mesh geometry={CYLINDER} material={metal(BRASS)} position={[0, 0.02, 0]} scale={[0.84, 0.04, 0.84]} />
      <mesh geometry={CYLINDER} material={stone('#16211c')} position={[0, 0.045, 0]} scale={[0.5, 0.02, 0.5]} />
    </group>
  );

  if (erased) {
    return (
      <group>
        {base}
        {pillars.map((p) => (
          <mesh key={p.key} geometry={BOX} material={VOID} position={[p.x, 0.045, p.z]} rotation={[0, p.turn, 0]} scale={[0.13, 0.012, 0.13]} />
        ))}
        <Flicker still={reducedMotion}>
          {pillars.map((p) =>
            p.key % 2 === 0 ? (
              <mesh key={p.key} geometry={BOX} material={holoMaterial(GHOST, 0.08)} position={[p.x, p.height / 2 + 0.04, p.z]} rotation={[0, p.turn, 0]} scale={[0.11, p.height, 0.11]} />
            ) : null,
          )}
        </Flicker>
        <LabelLight accent={accent} erased />
      </group>
    );
  }

  const pane = lite ? stone('#33483e') : glass('#bfe6d2');
  return (
    <group>
      {base}
      {pillars.map((p) => (
        <mesh key={p.key} geometry={BOX} material={pane} position={[p.x, p.height / 2 + 0.04, p.z]} rotation={[0, p.turn, 0]} scale={[0.11, p.height, 0.11]} />
      ))}
      <group ref={cores} position={[0, 0.04, 0]} scale={[1, 0.5, 1]}>
        {pillars.map((p) => (
          <mesh key={p.key} geometry={BOX} material={glow(accent, 1.5)} position={[p.x * (lite ? 0.9 : 1), p.height * 0.46, p.z * (lite ? 0.9 : 1)]} scale={[0.024, p.height * 0.92, 0.024]} />
        ))}
      </group>
      <group ref={globe} position={[0, 0.72, 0]}>
        <mesh geometry={SPHERE} material={OCEAN} scale={0.2} />
        <mesh geometry={SPHERE} material={holoMaterial(accent, 0.45)} scale={0.235} />
        <HoloRing radius={0.33} at={[0, 0, 0]} color={accent} tilt={0.4} />
      </group>
      <group ref={crown} position={[0, 1.62, 0]}>
        <HoloRing radius={0.7} at={[0, 0, 0]} color={accent} opacity={0.7} />
        {lite ? null : <HoloRing radius={0.76} at={[0, 0.05, 0]} color={accent} tilt={0.06} opacity={0.35} />}
      </group>
      <LabelLight accent={accent} erased={false} />
    </group>
  );
}

/* ─────────────────────── 2 · Solar becomes the cheapest power ─────────────────────── */

const COST_BARS = [1.3, 0.9, 0.58, 0.34, 0.18] as const;
const CELL_COLUMNS = [-0.4, -0.2, 0, 0.2, 0.4] as const;

function SolarPanel({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const sun = useRef<Group>(null);
  const rays = useRef<Group>(null);
  const beam = useRef<Mesh>(null);
  const bars = useRef<Group>(null);
  useFocus(active, reducedMotion, (k, t) => {
    if (sun.current) sun.current.scale.setScalar(1 + 0.35 * k + Math.sin(t * 1.1) * 0.04);
    if (rays.current) rays.current.rotation.z = t * (0.15 + 0.4 * k);
    if (beam.current) beam.current.scale.set(0.7 + 0.5 * k, BEAM_LENGTH, 0.7 + 0.5 * k);
    if (bars.current) bars.current.scale.y = 0.45 + 0.55 * k;
  });
  const stand = (
    <group>
      <mesh geometry={CYLINDER} material={metal(BRASS)} position={[0, 0.015, 0]} scale={[0.34, 0.03, 0.34]} />
      <mesh geometry={CYLINDER} material={metal(BRASS)} position={[0, 0.42, -0.06]} scale={[0.035, 0.82, 0.035]} />
      <mesh geometry={BOX} material={metal(BRASS)} position={[0, 0.84, -0.04]} rotation={[0.8, 0, 0]} scale={[0.5, 0.03, 0.06]} />
    </group>
  );

  if (erased) {
    return (
      <group>
        {stand}
        <Flicker still={reducedMotion}>
          <mesh geometry={BOX} material={holoMaterial(GHOST, 0.1)} position={[0.05, 0.92, 0.04]} rotation={[0.8, 0, 0]} scale={[1.24, 0.04, 0.82]} />
        </Flicker>
        <LabelLight accent={accent} erased />
      </group>
    );
  }

  return (
    <group>
      {stand}
      <group position={[0.05, 0.92, 0.04]} rotation={[0.8, 0, 0]}>
        <mesh geometry={BOX} material={metal('#aeb9c4')} scale={[1.28, 0.03, 0.86]} />
        <mesh geometry={BOX} material={PV} position={[0, 0.012, 0]} scale={[1.22, 0.03, 0.8]} />
        {CELL_COLUMNS.map((x) => (
          <mesh key={x} geometry={BOX} material={metal('#aeb9c4')} position={[x, 0.029, 0]} scale={[0.008, 0.004, 0.8]} />
        ))}
        <mesh geometry={BOX} material={metal('#aeb9c4')} position={[0, 0.029, 0]} scale={[1.22, 0.004, 0.008]} />
        <mesh geometry={BOX} material={glow(SUN, 1.1)} position={[-0.1, 0.03, 0.06]} scale={[0.19, 0.002, 0.26]} />
      </group>
      <group ref={sun} position={[SUN_AT.x, SUN_AT.y, SUN_AT.z]}>
        <mesh geometry={SPHERE} material={glow(SUN, 2.8)} scale={0.12} />
        <group ref={rays}>
          <HoloRing radius={0.2} at={[0, 0, 0]} color={SUN} tilt={-Math.PI / 2} opacity={0.8} />
          {quality === 'lite' ? null : <HoloRing radius={0.27} at={[0, 0, 0]} color={SUN} tilt={-Math.PI / 2 + 0.5} opacity={0.4} />}
        </group>
      </group>
      <mesh ref={beam} geometry={SUNBEAM} material={haze(SUN, 0.07)} position={BEAM_MID} quaternion={BEAM_TURN} scale={[0.7, BEAM_LENGTH, 0.7]} />
      <group ref={bars} position={[0, 0.04, -0.62]} scale={[1, 0.45, 1]}>
        {COST_BARS.map((height, i) => (
          <HoloPanel key={height} size={[0.2, height]} at={[-0.6 + i * 0.3, height / 2, 0]} color={accent} opacity={0.4} />
        ))}
      </group>
      <LabelLight accent={accent} erased={false} />
    </group>
  );
}

/* ───────────────────────── 3 · Thirty by thirty for nature ───────────────────────── */

const WEDGE_OUT = [-Math.cos(Math.PI / 3), Math.sin(Math.PI / 3)] as const;

function WildThird({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const globe = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const a = useRef<Group>(null);
  const b = useRef<Group>(null);
  const c = useRef<Group>(null);
  useFocus(active, reducedMotion, (k, t) => {
    if (globe.current) {
      globe.current.rotation.y = 0.6 + t * (0.14 + 0.2 * k);
      globe.current.position.y = 1.16 + Math.sin(t * 0.6) * 0.015;
    }
    if (ring.current) ring.current.rotation.z = t * 0.2;
    const gap = 0.025 + 0.11 * k;
    a.current?.position.set(WEDGE_OUT[0] * gap * 1.6, 0, WEDGE_OUT[1] * gap * 1.6);
    b.current?.position.set(WEDGE_OUT[0] * gap, 0, WEDGE_OUT[1] * gap);
    c.current?.position.set(WEDGE_OUT[0] * gap, 0, WEDGE_OUT[1] * gap);
  });
  const mount = (
    <group>
      <mesh geometry={CYLINDER} material={metal(BRASS)} position={[0, 0.015, 0]} scale={[0.32, 0.03, 0.32]} />
      <mesh geometry={CYLINDER} material={metal(BRASS)} position={[0, 0.3, 0]} scale={[0.03, 0.56, 0.03]} />
      <mesh geometry={CRADLE} material={metal(BRASS)} position={[0, 1.16, 0]} rotation={[0, 0, Math.PI]} />
    </group>
  );

  if (erased) {
    return (
      <group>
        {mount}
        <Flicker still={reducedMotion}>
          <mesh geometry={SPHERE} material={holoMaterial(GHOST, 0.08)} position={[0, 1.16, 0]} scale={0.5} />
        </Flicker>
        <LabelLight accent={accent} erased />
      </group>
    );
  }

  return (
    <group>
      {mount}
      <group ref={globe} position={[0, 1.16, 0]} rotation={[0, 0.6, 0]}>
        <mesh geometry={SPHERE_LITE} material={glow(accent, 1.3)} scale={0.15} />
        <group>
          <group ref={a}>
            <mesh geometry={WEDGE} material={WILD} />
            {quality === 'lite' ? null : <mesh geometry={WEDGE} material={holoMaterial(accent, 0.5)} scale={1.07} />}
          </group>
        </group>
        <group rotation={[0, TAU / 3, 0]}>
          <group ref={b}>
            <mesh geometry={WEDGE} material={LAND} />
          </group>
        </group>
        <group rotation={[0, (TAU / 3) * 2, 0]}>
          <group ref={c}>
            <mesh geometry={WEDGE} material={LAND} />
          </group>
        </group>
      </group>
      <group position={[0, 1.16, 0]} rotation={[Math.PI / 2 + 0.38, 0.2, 0]}>
        <group ref={ring}>
          <mesh geometry={OPEN_RING} material={holoMaterial(accent, 0.9)} />
        </group>
      </group>
      <HoloPanel size={[0.34, 0.16]} at={[0.66, 1.72, 0.1]} rotation={[0, -0.4, 0]} color={accent} opacity={0.3} />
      <LabelLight accent={accent} erased={false} />
    </group>
  );
}

/* ─────────────────────────────────── Decor ─────────────────────────────────── */

function mulberry(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let n = Math.imul(state ^ (state >>> 15), 1 | state);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

const HALF_WIDTH = TOPIC_ROOM_SIZE.width / 2;
const DEPTH = TOPIC_ROOM_SIZE.depth;
const HEIGHT = TOPIC_ROOM_SIZE.height;
const MID_Z = -DEPTH / 2;

/** Vines of instanced leaves climbing both side walls, thinning out behind the bays. */
function buildLeaves(lite: boolean): InstancedMesh {
  const random = mulberry(20260412);
  const stems = 11;
  const perStem = lite ? 16 : 46;
  const mesh = new InstancedMesh(LEAF, LEAF_MATERIAL, stems * perStem * 2);
  const dummy = new Object3D();
  dummy.rotation.order = 'YXZ';
  const tint = new Color();
  let index = 0;
  for (const side of [-1, 1] as const) {
    for (let s = 0; s < stems; s += 1) {
      const rootZ = -1.4 - (s / (stems - 1)) * (DEPTH - 2.8) + (random() - 0.5) * 0.8;
      const phase = random() * TAU;
      const reach = 3.4 + random() * 3.2;
      for (let n = 0; n < perStem; n += 1) {
        const y = 0.15 + Math.pow(random(), 0.8) * reach;
        const z = rootZ + Math.sin(y * 0.9 + phase) * 0.45 + (random() - 0.5) * (0.5 + y * 0.16);
        const nearBay = BAYS.some((bay) => Math.abs(z - bay.plinth[1]) < 1.9);
        const size = nearBay && y < 4.2 ? 0 : 0.6 + random() * 0.8;
        dummy.position.set(side * (HALF_WIDTH - 0.07 - random() * 0.06), Math.min(y, HEIGHT - 0.2), Math.max(-DEPTH + 0.3, Math.min(-0.3, z)));
        dummy.rotation.set((random() - 0.5) * 0.7, -side * Math.PI * 0.5 + (random() - 0.5) * 0.6, random() * TAU);
        dummy.scale.set(0.19 * size, 0.1 * size, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        mesh.setColorAt(index, tint.setHSL(0.3 + random() * 0.09, 0.5 + random() * 0.25, 0.16 + random() * 0.26));
        index += 1;
      }
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

/** Moss tufts in the floor joints and along the foot of both walls. */
function buildMoss(lite: boolean): InstancedMesh {
  const random = mulberry(7102026);
  const joints = 7;
  const perJoint = lite ? 14 : 44;
  const perWall = lite ? 30 : 110;
  const mesh = new InstancedMesh(TUFT, MOSS_MATERIAL, joints * perJoint + perWall * 2);
  const dummy = new Object3D();
  let index = 0;
  for (let j = 0; j < joints; j += 1) {
    const z = -3 - j * 3;
    for (let n = 0; n < perJoint; n += 1) {
      const x = (random() * 2 - 1) * (HALF_WIDTH - 0.3);
      const inAisle = Math.abs(x) < 1.9;
      const size = inAisle ? 0.025 + random() * 0.03 : 0.04 + random() * 0.1;
      dummy.position.set(x, 0.006, z + (random() - 0.5) * 0.07);
      dummy.rotation.set(0, random() * TAU, 0);
      dummy.scale.set(size * 1.8, inAisle ? 0.008 : 0.014 + random() * 0.02, size * 0.7);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      index += 1;
    }
  }
  for (const side of [-1, 1] as const) {
    for (let n = 0; n < perWall; n += 1) {
      const size = 0.06 + random() * 0.14;
      dummy.position.set(side * (HALF_WIDTH - 0.08 - random() * 0.22), 0.01, -0.4 - random() * (DEPTH - 0.8));
      dummy.rotation.set(0, random() * TAU, 0);
      dummy.scale.set(size, 0.025 + random() * 0.05, size * 1.4);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      index += 1;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

/** Pollen motes hanging in the shaft of dusk light. */
function buildPollen(count: number, seed: number): Points {
  const random = mulberry(seed);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (random() * 2 - 1) * 1.7;
    positions[i * 3 + 1] = 0.4 + random() * (HEIGHT - 1);
    positions[i * 3 + 2] = MID_Z + (random() * 2 - 1) * 6.2;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  const material = new PointsMaterial({ color: '#ffe2ad', size: 0.035, sizeAttenuation: true, transparent: true, opacity: 0.75, blending: AdditiveBlending, depthWrite: false });
  material.toneMapped = false;
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return points;
}

const SHAFT_LEANS = [-0.11, 0.02, 0.13] as const;

function PlanetDecor({ active, quality, reducedMotion }: RoomProps) {
  const lite = quality === 'lite';
  const leaves = useMemo(() => buildLeaves(lite), [lite]);
  const moss = useMemo(() => buildMoss(lite), [lite]);
  const pollenA = useMemo(() => buildPollen(lite ? 50 : 130, 31), [lite]);
  const pollenB = useMemo(() => (lite ? null : buildPollen(110, 77)), [lite]);
  useEffect(
    () => () => {
      leaves.dispose();
      moss.dispose();
      for (const pollen of [pollenA, pollenB]) {
        if (!pollen) continue;
        pollen.geometry.dispose();
        if (!Array.isArray(pollen.material)) pollen.material.dispose();
      }
    },
    [leaves, moss, pollenA, pollenB],
  );

  const time = useRef(0);
  useFrame((_, delta) => {
    if (!active || reducedMotion) return;
    time.current += Math.min(delta, 0.1);
    const t = time.current;
    pollenA.position.set(Math.sin(t * 0.07) * 0.3, Math.sin(t * 0.11) * 0.35, Math.sin(t * 0.05) * 0.4);
    pollenB?.position.set(Math.sin(t * 0.06 + 2) * 0.35, Math.sin(t * 0.09 + 1) * 0.4, Math.sin(t * 0.04 + 3) * 0.3);
  });

  const dusk = '#ffc88a';
  return (
    <group>
      <primitive object={leaves} />
      <primitive object={moss} />
      <primitive object={pollenA} />
      {pollenB ? <primitive object={pollenB} /> : null}

      {/* The skylight slot and its brass reveal. */}
      <mesh geometry={PLANE} material={glow('#ffd6a6', 1.9)} position={[0, HEIGHT - 0.05, MID_Z]} rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 13, 1]} />
      <mesh geometry={BOX} material={metal(BRASS)} position={[-0.6, HEIGHT - 0.06, MID_Z]} scale={[0.06, 0.12, 13.1]} />
      <mesh geometry={BOX} material={metal(BRASS)} position={[0.6, HEIGHT - 0.06, MID_Z]} scale={[0.06, 0.12, 13.1]} />

      {/* The shaft: sheets of light running along the aisle, so they are edge-on from the doors. */}
      {(lite ? SHAFT_LEANS.slice(1, 2) : SHAFT_LEANS).map((lean) => (
        <group key={lean} position={[0, HEIGHT - 0.06, MID_Z]} rotation={[0, 0, lean]}>
          <mesh geometry={PLANE} material={haze(dusk, 0.02)} position={[0, -(HEIGHT - 0.1) / 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[13, HEIGHT - 0.1, 1]} />
        </group>
      ))}
      {lite ? null : <mesh geometry={PLANE} material={haze(dusk, 0.03)} position={[0, 0.014, MID_Z]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.7, 13.4, 1]} />}
    </group>
  );
}

export const planetArt: TopicArt = {
  pieces: [SeedVault, ParisRing, SolarPanel, WildThird],
  Decor: PlanetDecor,
};
