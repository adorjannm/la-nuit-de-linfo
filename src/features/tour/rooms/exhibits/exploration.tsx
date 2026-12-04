'use client';

/**
 * The Exploration room ("Where we go next"): four bespoke pieces and the observatory dressing.
 * Everything is procedural. Idle motion reads the shared hologram clock, which only advances
 * while the room is active, so nothing here moves in a room the visitor is not in.
 */
import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Float32BufferAttribute,
  IcosahedronGeometry,
  LineBasicMaterial,
  Matrix4,
  MeshStandardMaterial,
  PointsMaterial,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Group,
  type InstancedMesh,
  type Material,
  type Mesh,
} from 'three';
import type { ExhibitArtProps, RoomProps, TopicArt } from '../../contracts';
import { HOLO_TIME, HoloBeam, holoMaterial } from '../../kit/hologram';
import { TOPIC_ROOM_SIZE } from '../../layout';
import { BOX, CONE, CYLINDER, glow, metal, stone, type V3 } from '../../kit/materials';

/* ───────────────────────────── Shared resources ───────────────────────────── */

/** Deterministic random numbers: the pieces look the same on every visit. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const HALF_PI = Math.PI / 2;
const UP = new Vector3(0, 1, 0);

const SPHERE = new SphereGeometry(1, 24, 16);
const SPHERE_LITE = new SphereGeometry(1, 12, 8);
/** A unit ring in the XY plane; scale it to the radius you need. */
const THIN_RING = new TorusGeometry(1, 0.007, 6, 96);
const THIN_RING_LITE = new TorusGeometry(1, 0.007, 4, 40);
const DETECTOR_RING = new TorusGeometry(0.62, 0.045, 12, 64);
/** An arc that starts at the origin and curls away: one particle track. */
const TRACK = new TorusGeometry(1, 0.011, 4, 14, 0.9).translate(-1, 0, 0);
/** A hexagonal mirror segment facing +Z. */
const HEX = new CylinderGeometry(0.122, 0.122, 0.022, 6).rotateX(HALF_PI);
const HEX_GHOST = new CylinderGeometry(0.62, 0.62, 0.02, 6).rotateX(HALF_PI);

function rockGeometry(detail: number, seed: number): BufferGeometry {
  const geometry = new IcosahedronGeometry(1, detail);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const bump =
      1 +
      0.16 * Math.sin(x * 3.1 + seed) * Math.cos(y * 2.7 - seed) +
      0.1 * Math.sin(z * 5.3 + seed * 2) +
      0.07 * Math.cos((x + y + z) * 7.1);
    position.setXYZ(i, x * bump, y * bump * 0.86, z * bump);
  }
  geometry.computeVertexNormals();
  return geometry;
}
const ROCK = rockGeometry(2, 1.7);
const ROCK_LITE = rockGeometry(1, 1.7);
const MOONLET = rockGeometry(1, 4.2);

const ROCK_MATERIAL = new MeshStandardMaterial({ color: '#7d756c', roughness: 0.95, metalness: 0.05, flatShading: true });
const HULL_MATERIAL = new MeshStandardMaterial({ color: '#ecebf2', roughness: 0.42, metalness: 0.25, emissive: '#4a4a52' });
const SOOT_MATERIAL = new MeshStandardMaterial({ color: '#15151b', roughness: 0.6, metalness: 0.4 });
const GOLD_MATERIAL = new MeshStandardMaterial({ color: '#f0b030', roughness: 0.2, metalness: 1, emissive: '#3b2600' });
const SHIELD_MATERIAL = new MeshStandardMaterial({ color: '#cfcbe8', roughness: 0.3, metalness: 0.85 });
const DEAD_LIGHT = new MeshStandardMaterial({ color: '#2a1216', roughness: 0.5, emissive: '#3a0d12' });

function matrixAt(position: V3, rotation: V3, scale: V3 | number): Matrix4 {
  const s = typeof scale === 'number' ? new Vector3(scale, scale, scale) : new Vector3(...scale);
  return new Matrix4().compose(new Vector3(...position), new Quaternion().setFromEuler(new Euler(...rotation)), s);
}

/** A unit cylinder stretched from `a` to `b`. */
function strut(a: V3, b: V3, radius: number): Matrix4 {
  const from = new Vector3(...a);
  const to = new Vector3(...b);
  const direction = to.clone().sub(from);
  const length = direction.length();
  return new Matrix4().compose(
    from.add(to).multiplyScalar(0.5),
    new Quaternion().setFromUnitVectors(UP, direction.normalize()),
    new Vector3(radius, length, radius),
  );
}

function Instances({ geometry, material, matrices }: { geometry: BufferGeometry; material: Material; matrices: readonly Matrix4[] }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices]);
  return <instancedMesh key={matrices.length} ref={ref} args={[geometry, material, matrices.length]} />;
}

/** Moves a 0..1 value toward its target at a museum pace. */
function approach(current: number, target: number, delta: number, seconds: number): number {
  const step = Math.min(delta, 0.1) / seconds;
  return target > current ? Math.min(target, current + step) : Math.max(target, current - step);
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/* ───────────────────────────── What an erasure leaves ───────────────────────────── */

const MOUNT_MATRICES = [
  strut([-0.28, 0, 0], [-0.28, 0.55, 0], 0.014),
  strut([0.28, 0, 0], [0.28, 0.55, 0], 0.014),
  strut([-0.28, 0.55, 0], [-0.2, 0.62, 0], 0.01),
  strut([0.28, 0.55, 0], [0.2, 0.62, 0], 0.01),
  matrixAt([-0.28, 0.008, 0], [0, 0, 0], [0.06, 0.016, 0.06]),
  matrixAt([0.28, 0.008, 0], [0, 0, 0], [0.06, 0.016, 0.06]),
];

/** Empty mounts, a dead label light and a ghost of the missing object that fails to hold. */
function Residue({ accent, reducedMotion, children }: { accent: string; reducedMotion: boolean; children: ReactNode }) {
  const ghost = useRef<Group>(null);
  const brass = useMemo(() => metal('#8d7a52'), []);
  useFrame(() => {
    const group = ghost.current;
    if (!group || reducedMotion) return;
    const t = HOLO_TIME.value;
    group.visible = Math.sin(t * 11.3) + Math.sin(t * 4.7) + Math.sin(t * 1.9) > -0.9;
    group.position.x = Math.sin(t * 23) > 0.93 ? 0.03 : 0;
  });
  return (
    <group>
      <Instances geometry={CYLINDER} material={brass} matrices={MOUNT_MATRICES} />
      <mesh geometry={BOX} material={DEAD_LIGHT} position={[0.62, 0.012, 0.7]} scale={[0.16, 0.024, 0.05]} />
      <group ref={ghost}>{children}</group>
      <mesh geometry={THIN_RING_LITE} material={holoMaterial(accent, 0.12)} position={[0, 0.01, 0]} rotation={[HALF_PI, 0, 0]} scale={0.5} />
    </group>
  );
}

/* ───────────────────────────── 0 · The Higgs boson ───────────────────────────── */

function trackMatrices(count: number): Matrix4[] {
  const random = seeded(2012);
  return Array.from({ length: count }, () =>
    matrixAt(
      [0, 0, 0],
      [random() * Math.PI * 2, random() * Math.PI * 2, random() * Math.PI * 2],
      0.35 + random() * 0.5,
    ),
  );
}
const TRACKS = trackMatrices(34);
const TRACKS_LITE = trackMatrices(14);
const MAGNETS = Array.from({ length: 8 }, (_, k) => {
  const angle = (k / 8) * Math.PI * 2 + Math.PI / 8;
  return matrixAt([Math.cos(angle) * 0.62, Math.sin(angle) * 0.62, 0], [0, 0, angle], [0.15, 0.2, 0.13]);
});
const HIGGS_CRADLE = [
  strut([-0.36, 0, 0], [-0.36, 0.62, 0], 0.022),
  strut([0.36, 0, 0], [0.36, 0.62, 0], 0.022),
  strut([-0.42, 0.02, 0], [0.42, 0.02, 0], 0.03),
];
const HIGGS_Y = 1.12;

function HiggsLive({ accent, active, quality, reducedMotion }: ExhibitArtProps) {
  const lite = quality === 'lite';
  const tracks = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const energy = useRef(0);
  const steel = useMemo(() => metal('#3d4152'), []);
  const brass = useMemo(() => metal('#b08d4a'), []);
  useFrame((_, delta) => {
    if (reducedMotion) return;
    energy.current = approach(energy.current, active ? 1 : 0, delta, 1.2);
    const e = smooth(energy.current);
    const t = HOLO_TIME.value;
    if (tracks.current) {
      tracks.current.rotation.set(t * 0.11, t * (0.16 + e * 0.5), t * 0.07);
      tracks.current.scale.setScalar(0.72 + e * 0.38 + Math.sin(t * 1.3) * 0.03);
    }
    if (core.current) core.current.scale.setScalar(0.05 + e * 0.035 + Math.sin(t * 3.1) * 0.006);
  });
  return (
    <group>
      <Instances geometry={CYLINDER} material={steel} matrices={HIGGS_CRADLE} />
      <group position={[0, HIGGS_Y, 0]}>
        <mesh geometry={DETECTOR_RING} material={steel} />
        <Instances geometry={BOX} material={brass} matrices={MAGNETS} />
        <mesh geometry={lite ? THIN_RING_LITE : THIN_RING} material={holoMaterial(accent, 0.9)} scale={0.5} />
        {!lite && <mesh geometry={THIN_RING} material={holoMaterial(accent, 0.5)} scale={0.78} position={[0, 0, 0.09]} />}
        <group ref={tracks} scale={0.82} rotation={[0.4, 0.3, 0.1]}>
          <Instances geometry={TRACK} material={glow(accent, 1.6)} matrices={lite ? TRACKS_LITE : TRACKS} />
        </group>
        <mesh ref={core} geometry={SPHERE_LITE} material={glow('#fff4d6', 3)} scale={0.055} />
      </group>
    </group>
  );
}

function HiggsPiece(props: ExhibitArtProps) {
  if (!props.erased) return <HiggsLive {...props} />;
  return (
    <Residue accent={props.accent} reducedMotion={props.reducedMotion}>
      <mesh geometry={DETECTOR_RING} material={holoMaterial(props.accent, 0.1)} position={[0, HIGGS_Y, 0]} />
    </Residue>
  );
}

/* ───────────────────────────── 1 · The reusable rocket ───────────────────────────── */

const LEGS = Array.from({ length: 4 }, (_, k) => {
  const angle = (k / 4) * Math.PI * 2 + Math.PI / 4;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    strut([c * 0.07, 0.36, s * 0.07], [c * 0.36, 0.075, s * 0.36], 0.016),
    strut([c * 0.07, 0.2, s * 0.07], [c * 0.36, 0.075, s * 0.36], 0.009),
    matrixAt([c * 0.36, 0.068, s * 0.36], [0, 0, 0], [0.035, 0.016, 0.035]),
  ];
}).flat();
const FINS = Array.from({ length: 4 }, (_, k) => {
  const angle = (k / 4) * Math.PI * 2 + Math.PI / 4;
  return matrixAt([Math.cos(angle) * 0.125, 1.36, Math.sin(angle) * 0.125], [0, -angle, 0], [0.11, 0.008, 0.075]);
});
const CORRIDOR: readonly { y: number; radius: number }[] = [
  { y: 1.72, radius: 0.2 },
  { y: 1.9, radius: 0.14 },
  { y: 2.06, radius: 0.09 },
];

function RocketLive({ accent, active, quality, reducedMotion }: ExhibitArtProps) {
  const lite = quality === 'lite';
  const rocket = useRef<Group>(null);
  const flame = useRef<Mesh>(null);
  const hop = useRef(0);
  const pad = useMemo(() => stone('#1b1c26'), []);
  useFrame((_, delta) => {
    if (reducedMotion) return;
    // Standing in front of it makes it fly once more: up, a hover, and back onto its legs.
    // A hop always runs forward to touchdown; walking away re-arms it without flying it backwards.
    if (active || (hop.current > 0 && hop.current < 1)) hop.current = approach(hop.current, 1, delta, 4.5);
    else hop.current = 0;
    const arc = Math.sin(hop.current * Math.PI);
    if (rocket.current) {
      rocket.current.position.y = arc * 0.2;
      rocket.current.rotation.y = HOLO_TIME.value * 0.08;
    }
    if (flame.current) {
      flame.current.visible = arc > 0.02;
      flame.current.scale.set(0.05, 0.1 + arc * 0.22 + Math.sin(HOLO_TIME.value * 17) * 0.02, 0.05);
    }
  });
  return (
    <group>
      <mesh geometry={CYLINDER} material={pad} position={[0, 0.03, 0]} scale={[0.6, 0.06, 0.6]} />
      <mesh geometry={THIN_RING} material={holoMaterial(accent, 0.9)} position={[0, 0.066, 0]} rotation={[HALF_PI, 0, 0]} scale={0.5} />
      <mesh geometry={THIN_RING_LITE} material={holoMaterial(accent, 0.6)} position={[0, 0.066, 0]} rotation={[HALF_PI, 0, 0]} scale={0.2} />
      <group ref={rocket}>
        <mesh geometry={CYLINDER} material={HULL_MATERIAL} position={[0, 0.86, 0]} scale={[0.075, 1.32, 0.075]} />
        <mesh geometry={CYLINDER} material={SOOT_MATERIAL} position={[0, 1.44, 0]} scale={[0.078, 0.17, 0.078]} />
        <mesh geometry={CYLINDER} material={SOOT_MATERIAL} position={[0, 0.25, 0]} scale={[0.079, 0.12, 0.079]} />
        <Instances geometry={CYLINDER} material={SOOT_MATERIAL} matrices={LEGS} />
        <Instances geometry={BOX} material={SOOT_MATERIAL} matrices={FINS} />
        <mesh ref={flame} geometry={CONE} material={glow('#ffd9a0', 3)} position={[0, 0.13, 0]} rotation={[Math.PI, 0, 0]} scale={[0.05, 0.1, 0.05]} visible={false} />
      </group>
      <HoloBeam radius={0.03} height={0.62} at={[0, 1.56, 0]} color={accent} opacity={0.5} />
      {!lite &&
        CORRIDOR.map((ring) => (
          <mesh key={ring.y} geometry={THIN_RING_LITE} material={holoMaterial(accent, 0.55)} position={[0, ring.y, 0]} rotation={[HALF_PI, 0, 0]} scale={ring.radius} />
        ))}
    </group>
  );
}

function RocketPiece(props: ExhibitArtProps) {
  if (!props.erased) return <RocketLive {...props} />;
  return (
    <Residue accent={props.accent} reducedMotion={props.reducedMotion}>
      <mesh geometry={CYLINDER} material={holoMaterial(props.accent, 0.1)} position={[0, 0.86, 0]} scale={[0.075, 1.32, 0.075]} />
    </Residue>
  );
}

/* ───────────────────────────── 2 · The Webb telescope ───────────────────────────── */

const HEX_STEP = 0.128;
const MIRROR: Matrix4[] = [];
for (let q = -2; q <= 2; q += 1) {
  for (let r = -2; r <= 2; r += 1) {
    const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
    if (ring === 0 || ring > 2) continue;
    MIRROR.push(matrixAt([HEX_STEP * Math.sqrt(3) * (q + r / 2), HEX_STEP * 1.5 * r, 0], [0, 0, 0], 1));
  }
}
const SHIELD_LAYERS = [0, 1, 2, 3, 4].map((k) => matrixAt([0, -0.74 - k * 0.028, 0.12], [0, Math.PI / 4, 0], [0.95 - k * 0.03, 0.005, 0.95 - k * 0.03]));
const SECONDARY: V3 = [0, 0, 0.78];
const WEBB_FRAME = [
  strut([0, 0.52, 0.02], SECONDARY, 0.007),
  strut([-0.45, -0.3, 0.02], SECONDARY, 0.007),
  strut([0.45, -0.3, 0.02], SECONDARY, 0.007),
  strut([0, -0.72, 0.02], [0, -0.56, -0.04], 0.03),
  strut([0, -0.56, -0.05], [0, 0.5, -0.05], 0.018),
  strut([-0.5, 0, -0.05], [0.5, 0, -0.05], 0.018),
];
const WEBB_Y = 1.06;
const STAR: V3 = [0.5, 1.82, 0.62];

function WebbLive({ accent, active, quality, reducedMotion }: ExhibitArtProps) {
  const lite = quality === 'lite';
  const scope = useRef<Group>(null);
  const star = useRef<Group>(null);
  const focus = useRef(0);
  const steel = useMemo(() => metal('#2b2d3a'), []);
  useFrame((_, delta) => {
    if (reducedMotion) return;
    focus.current = approach(focus.current, active ? 1 : 0, delta, 1.6);
    const e = smooth(focus.current);
    const t = HOLO_TIME.value;
    // Idle: a slow search across the sky. Watched: it settles on the speck of first light.
    if (scope.current) scope.current.rotation.set(-0.34 - e * 0.1, (1 - e) * Math.sin(t * 0.22) * 0.3 + e * 0.32, 0);
    if (star.current) star.current.scale.setScalar(1 + e * 1.1 + Math.sin(t * 2.3) * 0.08);
  });
  return (
    <group>
      <mesh geometry={CYLINDER} material={steel} position={[0, 0.13, 0]} scale={[0.03, 0.26, 0.03]} />
      <mesh geometry={CYLINDER} material={steel} position={[0, 0.012, 0]} scale={[0.2, 0.024, 0.2]} />
      <group ref={scope} position={[0, WEBB_Y, 0]} rotation={[-0.34, 0.2, 0]}>
        <group rotation={[0, 0, Math.PI / 6]}>
          <Instances geometry={HEX} material={GOLD_MATERIAL} matrices={MIRROR} />
        </group>
        <Instances geometry={CYLINDER} material={steel} matrices={WEBB_FRAME} />
        <mesh geometry={CYLINDER} material={GOLD_MATERIAL} position={SECONDARY} rotation={[HALF_PI, 0, 0]} scale={[0.05, 0.012, 0.05]} />
        <group scale={[1.22, 1, 0.62]}>
          <Instances geometry={BOX} material={SHIELD_MATERIAL} matrices={lite ? SHIELD_LAYERS.slice(0, 2) : SHIELD_LAYERS} />
        </group>
        {!lite && <mesh geometry={THIN_RING} material={holoMaterial(accent, 0.6)} position={[0, 0, -0.03]} scale={0.72} />}
      </group>
      <group ref={star} position={STAR}>
        <mesh geometry={SPHERE_LITE} material={glow('#fff1cf', 3.2)} scale={0.028} />
        <mesh geometry={THIN_RING_LITE} material={holoMaterial(accent, 0.8)} scale={0.09} />
        {!lite && <mesh geometry={THIN_RING_LITE} material={holoMaterial(accent, 0.4)} scale={0.15} rotation={[0.5, 0.4, 0]} />}
      </group>
    </group>
  );
}

function WebbPiece(props: ExhibitArtProps) {
  if (!props.erased) return <WebbLive {...props} />;
  return (
    <Residue accent={props.accent} reducedMotion={props.reducedMotion}>
      <mesh geometry={HEX_GHOST} material={holoMaterial(props.accent, 0.1)} position={[0, WEBB_Y, 0]} rotation={[-0.34, 0.2, 0]} />
    </Residue>
  );
}

/* ───────────────────────────── 3 · DART ───────────────────────────── */

const ORBIT = 0.66;
const DART_Y = 1.16;
const ORBIT_TILT: V3 = [0.3, 0, 0.14];

function DartLive({ accent, active, quality, reducedMotion }: ExhibitArtProps) {
  const lite = quality === 'lite';
  const rock = useRef<Mesh>(null);
  const orbiter = useRef<Group>(null);
  const flash = useRef<Mesh>(null);
  const impact = useRef(0);
  const angle = useRef(0.9);
  const lastTime = useRef(HOLO_TIME.value);
  const steel = useMemo(() => metal('#2b2d3a'), []);
  useFrame((_, delta) => {
    if (reducedMotion) return;
    const t = HOLO_TIME.value;
    const dt = Math.min(Math.max(t - lastTime.current, 0), 0.1);
    lastTime.current = t;
    impact.current = approach(impact.current, active ? 1 : 0, delta, 1.4);
    const e = smooth(impact.current);
    // The whole point of the mission: after the hit, the moonlet circles faster.
    angle.current += dt * (0.22 + e * 0.5);
    if (orbiter.current) orbiter.current.rotation.y = angle.current;
    if (rock.current) rock.current.rotation.y = t * 0.05;
    if (flash.current) flash.current.scale.setScalar(0.022 + e * 0.05 + Math.sin(t * 5.1) * 0.006 * (1 + e * 2));
  });
  return (
    <group>
      <mesh geometry={CYLINDER} material={steel} position={[0, 0.42, 0]} scale={[0.022, 0.84, 0.022]} />
      <mesh geometry={CYLINDER} material={steel} position={[0, 0.012, 0]} scale={[0.18, 0.024, 0.18]} />
      <mesh ref={rock} geometry={lite ? ROCK_LITE : ROCK} material={ROCK_MATERIAL} position={[0, DART_Y, 0]} scale={0.33} />
      <group position={[0, DART_Y, 0]} rotation={ORBIT_TILT}>
        <mesh geometry={lite ? THIN_RING_LITE : THIN_RING} material={holoMaterial(accent, 0.9)} rotation={[HALF_PI, 0, 0]} scale={ORBIT} />
        {!lite && <mesh geometry={THIN_RING} material={holoMaterial(accent, 0.35)} rotation={[HALF_PI, 0, 0]} scale={ORBIT * 0.9} />}
        <group ref={orbiter} rotation={[0, 0.9, 0]}>
          <mesh geometry={MOONLET} material={ROCK_MATERIAL} position={[ORBIT, 0, 0]} scale={0.085} />
          <mesh geometry={CYLINDER} material={glow('#fff1cf', 2.6)} position={[ORBIT, 0, -0.34]} rotation={[HALF_PI, 0, 0]} scale={[0.005, 0.5, 0.005]} />
          <mesh ref={flash} geometry={SPHERE_LITE} material={glow('#fff1cf', 3.2)} position={[ORBIT, 0, -0.09]} scale={0.024} />
          {!lite && <mesh geometry={CONE} material={holoMaterial(accent, 0.5)} position={[ORBIT, 0, -0.2]} rotation={[HALF_PI, 0, 0]} scale={[0.1, 0.24, 0.1]} />}
        </group>
      </group>
    </group>
  );
}

function DartPiece(props: ExhibitArtProps) {
  if (!props.erased) return <DartLive {...props} />;
  return (
    <Residue accent={props.accent} reducedMotion={props.reducedMotion}>
      <mesh geometry={SPHERE_LITE} material={holoMaterial(props.accent, 0.1)} position={[0, DART_Y, 0]} scale={0.33} />
      <mesh geometry={THIN_RING_LITE} material={holoMaterial(props.accent, 0.2)} position={[0, DART_Y, 0]} rotation={[HALF_PI + 0.3, 0, 0.14]} scale={ORBIT} />
    </Residue>
  );
}

/* ───────────────────────────── Decor: the observatory ───────────────────────────── */

const { width: ROOM_W, depth: ROOM_D, height: ROOM_H } = TOPIC_ROOM_SIZE;
const SKY_Y = ROOM_H - 0.18;

interface Constellation {
  at: readonly [number, number];
  scale: number;
  stars: readonly (readonly [number, number])[];
  lines: readonly (readonly [number, number])[];
}
/** Orion, the Plough and Cassiopeia, drawn on the ceiling as the visitor walks under them. */
const CONSTELLATIONS: readonly Constellation[] = [
  {
    at: [4.1, -7.5],
    scale: 1.5,
    stars: [[-0.6, 1], [0.5, 0.9], [-0.2, 0.05], [0, 0], [0.2, -0.05], [-0.5, -1], [0.6, -0.95]],
    lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]],
  },
  {
    at: [-3.6, -12.5],
    scale: 1.7,
    stars: [[-1.6, 0.5], [-1, 0.65], [-0.5, 0.5], [0, 0.3], [0.1, -0.25], [0.75, -0.3], [0.85, 0.3]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  {
    at: [3.4, -18.5],
    scale: 1.6,
    stars: [[-1, 0.4], [-0.5, -0.3], [0, 0.2], [0.5, -0.35], [1, 0.35]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
];

function skyGeometries(count: number) {
  const random = seeded(2046);
  const dim: number[] = [];
  for (let i = 0; i < count; i += 1) {
    dim.push((random() - 0.5) * (ROOM_W - 0.8), SKY_Y + random() * 0.08, -0.4 - random() * (ROOM_D - 0.8));
  }
  const bright: number[] = [];
  const lines: number[] = [];
  for (const figure of CONSTELLATIONS) {
    const place = ([u, v]: readonly [number, number]): V3 => [figure.at[0] + u * figure.scale, SKY_Y - 0.04, figure.at[1] - v * figure.scale];
    for (const star of figure.stars) bright.push(...place(star));
    for (const [a, b] of figure.lines) lines.push(...place(figure.stars[a]), ...place(figure.stars[b]));
  }
  for (let i = 0; i < count / 12; i += 1) {
    bright.push((random() - 0.5) * (ROOM_W - 1), SKY_Y, -0.5 - random() * (ROOM_D - 1));
  }
  const build = (values: number[]) => new BufferGeometry().setAttribute('position', new Float32BufferAttribute(values, 3));
  return { dim: build(dim), bright: build(bright), lines: build(lines) };
}

const HORIZON_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
/** The limb of a planet: a hard bright edge, a thin atmosphere above it, night below. */
const HORIZON_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec2 uSize;
  varying vec2 vUv;
  void main() {
    vec2 p = vec2((vUv.x - 0.5) * uSize.x, vUv.y * uSize.y);
    float radius = 22.0;
    float d = length(p - vec2(0.0, uSize.y * 0.42 - radius)) - radius;
    float air = exp(-max(d, 0.0) * 2.6) * step(0.0, d);
    float edge = exp(-abs(d) * 26.0);
    float ground = exp(d * 5.0) * (1.0 - step(0.0, d)) * 0.22;
    float fade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x) * smoothstep(0.0, 0.1, vUv.y);
    vec3 color = uColor * (air * 0.55 + ground) + mix(uColor, vec3(1.0), 0.6) * edge * 1.3;
    gl_FragColor = vec4(color * fade, 1.0);
  }
`;
const HORIZON_SIZE: readonly [number, number] = [ROOM_W - 1.2, 2.7];

const ORRERY: readonly { radius: number; tilt: V3; speed: number; planet: number }[] = [
  { radius: 0.8, tilt: [0.22, 0, 0.1], speed: 0.21, planet: 0.05 },
  { radius: 1.2, tilt: [-0.14, 0, 0.2], speed: 0.13, planet: 0.075 },
  { radius: 1.65, tilt: [0.1, 0, -0.16], speed: 0.08, planet: 0.06 },
  { radius: 2.1, tilt: [-0.08, 0, -0.07], speed: 0.05, planet: 0.1 },
];
const ORRERY_AT: V3 = [0, 5.1, -11];

function Decor({ active, quality, reducedMotion }: RoomProps) {
  const lite = quality === 'lite';
  const accent = '#ab93ff';
  const arms = useRef<(Group | null)[]>([]);
  const sky = useMemo(() => skyGeometries(lite ? 260 : 720), [lite]);
  const materials = useMemo(
    () => ({
      dim: new PointsMaterial({ color: '#aab0d8', size: 0.045, sizeAttenuation: true, toneMapped: false }),
      bright: new PointsMaterial({ color: '#ffffff', size: 0.1, sizeAttenuation: true, toneMapped: false }),
      lines: new LineBasicMaterial({ color: accent, transparent: true, opacity: 0.45, toneMapped: false }),
      horizon: new ShaderMaterial({
        vertexShader: HORIZON_VERTEX,
        fragmentShader: HORIZON_FRAGMENT,
        uniforms: { uColor: { value: new Color(accent) }, uSize: { value: HORIZON_SIZE } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    }),
    [],
  );
  useEffect(
    () => () => {
      sky.dim.dispose();
      sky.bright.dispose();
      sky.lines.dispose();
    },
    [sky],
  );
  useEffect(
    () => () => {
      materials.dim.dispose();
      materials.bright.dispose();
      materials.lines.dispose();
      materials.horizon.dispose();
    },
    [materials],
  );
  useFrame(() => {
    if (!active || reducedMotion) return;
    const t = HOLO_TIME.value;
    for (let i = 0; i < ORRERY.length; i += 1) {
      const arm = arms.current[i];
      if (arm) arm.rotation.y = i * 1.7 + t * ORRERY[i].speed;
    }
  });
  const ring = lite ? THIN_RING_LITE : THIN_RING;
  return (
    <group>
      <points geometry={sky.dim} material={materials.dim} />
      <points geometry={sky.bright} material={materials.bright} />
      <lineSegments geometry={sky.lines} material={materials.lines} />
      <mesh position={[0, 4.1 + HORIZON_SIZE[1] / 2, -ROOM_D + 0.12]} scale={[HORIZON_SIZE[0], HORIZON_SIZE[1], 1]} material={materials.horizon}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group position={ORRERY_AT}>
        <mesh geometry={lite ? SPHERE_LITE : SPHERE} material={glow('#ffe9c2', 2.4)} scale={0.17} />
        <mesh geometry={SPHERE_LITE} material={holoMaterial(accent, 0.35)} scale={0.3} />
        {ORRERY.map((orbit, index) => (
          <group key={orbit.radius} rotation={orbit.tilt}>
            <mesh geometry={ring} material={holoMaterial(accent, 0.8)} rotation={[HALF_PI, 0, 0]} scale={orbit.radius} />
            <group
              ref={(node) => {
                arms.current[index] = node;
              }}
              rotation={[0, index * 1.7, 0]}
            >
              <mesh geometry={SPHERE_LITE} material={glow(accent, 1.8)} position={[orbit.radius, 0, 0]} scale={orbit.planet} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

/** The four pieces of the exploration room, by slot, and its observatory dressing. */
export const explorationArt: TopicArt = {
  pieces: [HiggsPiece, RocketPiece, WebbPiece, DartPiece],
  Decor,
};
