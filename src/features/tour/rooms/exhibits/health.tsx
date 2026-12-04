'use client';

/**
 * The Health room ("How we live better"): four bespoke pieces and the room's set dressing.
 * A clean lab at night: brass and glass objects, turquoise light for the idea behind each one.
 * All geometry is created once at module scope; all motion reads the shared hologram clock, so
 * nothing moves while the room is inactive or when reduced motion is on.
 */
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  AdditiveBlending,
  Color,
  Curve,
  DoubleSide,
  ExtrudeGeometry,
  IcosahedronGeometry,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Group,
  type InstancedMesh,
  type Material,
  type Mesh,
} from 'three';
import type { ExhibitArtProps, RoomProps, TopicArt } from '../../contracts';
import { HOLO_TIME, HoloBeam, HoloRing, holoMaterial } from '../../kit/hologram';
import { BOX, CYLINDER, PLANE, glass, glow, metal, stone, type V3 } from '../../kit/materials';

const BRASS = '#cdb083';
const STEEL = '#c9d3d8';
const GHOST = '#8a8f99';
const DEAD = '#a8574d';
/** The room accent (theme.ts, health): `Decor` receives no accent prop. */
const ROOM_ACCENT = '#46e5d2';

/* ───────────────────────────── Shared geometry ───────────────────────────── */

const SPHERE = new SphereGeometry(1, 24, 16);
const PARTICLE = new IcosahedronGeometry(1, 1);
const DOME = new SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
const HALF_SHELL = new SphereGeometry(1, 20, 12, 0, Math.PI, 0, Math.PI / 2);
const TORUS = new TorusGeometry(1, 0.07, 10, 40);

class HelixCurve extends Curve<Vector3> {
  constructor(
    private readonly radius: number,
    private readonly height: number,
    private readonly turns: number,
    private readonly phase: number,
  ) {
    super();
  }

  override getPoint(t: number, target = new Vector3()): Vector3 {
    const angle = this.phase + t * this.turns * Math.PI * 2;
    return target.set(this.radius * Math.cos(angle), t * this.height, this.radius * Math.sin(angle));
  }
}

/** A coil around the X axis that unwinds into a straight line: one strand of mRNA. */
class UnwindCurve extends Curve<Vector3> {
  constructor() {
    super();
  }

  override getPoint(t: number, target = new Vector3()): Vector3 {
    const radius = 0.2 * Math.pow(1 - t, 0.8);
    const angle = t * Math.PI * 12;
    return target.set(-0.82 + 1.17 * t, radius * Math.cos(angle), radius * Math.sin(angle));
  }
}

const Y_AXIS = new Vector3(0, 1, 0);

/** Rungs of a double helix standing on the origin, as instance matrices of the unit cylinder. */
function rungMatrices(radius: number, height: number, turns: number, count: number, thickness: number): Matrix4[] {
  const direction = new Vector3();
  const quaternion = new Quaternion();
  const scale = new Vector3(thickness, radius * 2, thickness);
  return Array.from({ length: count }, (_, index) => {
    const t = (index + 0.5) / count;
    const angle = t * turns * Math.PI * 2;
    direction.set(Math.cos(angle), 0, Math.sin(angle));
    quaternion.setFromUnitVectors(Y_AXIS, direction);
    return new Matrix4().compose(new Vector3(0, t * height, 0), quaternion, scale);
  });
}

const DNA = { radius: 0.17, height: 1.26, turns: 2.5 };
const DNA_A = new TubeGeometry(new HelixCurve(DNA.radius, DNA.height, DNA.turns, 0), 90, 0.018, 6);
const DNA_B = new TubeGeometry(new HelixCurve(DNA.radius, DNA.height, DNA.turns, Math.PI), 90, 0.018, 6);
const DNA_RUNGS = rungMatrices(DNA.radius, DNA.height, DNA.turns, 14, 0.008);

const COLUMN = { radius: 0.3, height: 5.4, turns: 4 };
const COLUMN_A = new TubeGeometry(new HelixCurve(COLUMN.radius, COLUMN.height, COLUMN.turns, 0), 160, 0.028, 6);
const COLUMN_B = new TubeGeometry(new HelixCurve(COLUMN.radius, COLUMN.height, COLUMN.turns, Math.PI), 160, 0.028, 6);
const COLUMN_RUNGS = rungMatrices(COLUMN.radius, COLUMN.height, COLUMN.turns, 30, 0.012);

const RIBBON = new TubeGeometry(new UnwindCurve(), 220, 0.016, 6);

const BLADE = (() => {
  const shape = new Shape();
  shape.moveTo(-0.04, 0.06);
  shape.lineTo(0.04, 0.06);
  shape.lineTo(0.034, -0.3);
  shape.lineTo(0, -0.56);
  shape.lineTo(-0.04, -0.12);
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false });
})();

const VLP_ORBIT: V3[] = Array.from({ length: 9 }, (_, index) => {
  const angle = (index / 9) * Math.PI * 2;
  return [0.44 * Math.cos(angle), 0.07 * Math.sin(angle * 2), 0.44 * Math.sin(angle)];
});

/* ───────────────────────────────── Helpers ───────────────────────────────── */

function M({ g, m, p, s, r }: { g: BufferGeometry; m: Material; p?: V3; s?: V3 | number; r?: V3 }) {
  return <mesh geometry={g} material={m} position={p} scale={s} rotation={r} />;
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
  return <instancedMesh ref={ref} args={[geometry, material, matrices.length]} />;
}

/** 0 → 1 while the visitor stands in front of the piece (a cut with reduced motion). */
function useEase(target: boolean, instant: boolean) {
  const value = useRef(0);
  useFrame((_, delta) => {
    const goal = target ? 1 : 0;
    value.current = instant ? goal : value.current + (goal - value.current) * Math.min(1, delta * 2.2);
  });
  return value;
}

/** What is left of an erased piece: a ghost that drops out now and then, and a dead label light. */
function Lost({ children }: { children: ReactNode }) {
  const ghost = useRef<Group>(null);
  useFrame(() => {
    const t = HOLO_TIME.value;
    if (ghost.current) ghost.current.visible = Math.sin(t * 13.1) + Math.sin(t * 7.3) + Math.sin(t * 2.9) > -1.5;
  });
  return (
    <group>
      <group ref={ghost}>{children}</group>
      <HoloRing radius={0.62} at={[0, 0.03, 0]} color={DEAD} opacity={0.4} />
      <M g={BOX} m={metal('#3a3d42')} p={[0, 0.03, 0.7]} s={[0.34, 0.05, 0.1]} />
      <M g={BOX} m={glow(DEAD, 0.5)} p={[0.13, 0.058, 0.7]} s={[0.03, 0.006, 0.03]} />
    </group>
  );
}

const ghostMaterial = () => holoMaterial(GHOST, 0.09);

/* ─────────────────────── 0 · The HPV vaccine: a syringe ─────────────────────── */

function SyringePiece({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const ease = useEase(active, reducedMotion);
  const orbit = useRef<Group>(null);
  const liquid = useRef<Mesh>(null);
  const plunger = useRef<Group>(null);
  useFrame(() => {
    const k = ease.current;
    const t = HOLO_TIME.value;
    if (orbit.current) {
      orbit.current.rotation.y = t * 0.45;
      const reach = 1 - 0.28 * k;
      orbit.current.scale.set(reach, 1, reach);
      orbit.current.position.y = 1.58 + Math.sin(t * 0.8) * 0.03;
    }
    const fill = 0.58 - 0.26 * k;
    if (liquid.current) {
      liquid.current.scale.y = fill;
      liquid.current.position.y = 1.13 - fill / 2;
    }
    if (plunger.current) plunger.current.position.y = 0.26 * k;
  });

  const brass = metal(BRASS);
  const mounts = (
    <group>
      <M g={CYLINDER} m={brass} p={[0, 0.02, 0]} s={[0.42, 0.04, 0.42]} />
      <M g={BOX} m={brass} p={[-0.27, 0.21, 0]} s={[0.03, 0.4, 0.03]} />
      <M g={BOX} m={brass} p={[0.27, 0.21, 0]} s={[0.03, 0.4, 0.03]} />
      <M g={TORUS} m={brass} p={[0, 0.41, 0]} s={[0.27, 0.27, 0.2]} r={[Math.PI / 2, 0, 0]} />
    </group>
  );

  if (erased) {
    return (
      <group>
        {mounts}
        <Lost>
          <M g={CYLINDER} m={ghostMaterial()} p={[0, 0.79, 0]} s={[0.17, 0.75, 0.17]} />
          <M g={CYLINDER} m={ghostMaterial()} p={[0, 1.55, 0]} s={[0.012, 0.6, 0.012]} />
        </Lost>
      </group>
    );
  }

  const particles = quality === 'lite' ? VLP_ORBIT.filter((_, index) => index % 2 === 0) : VLP_ORBIT;
  return (
    <group>
      {mounts}
      {/* barrel, liquid, plunger */}
      <mesh ref={liquid} geometry={CYLINDER} material={glow(accent, 1.15)} position={[0, 0.84, 0]} scale={[0.135, 0.58, 0.135]} />
      <group ref={plunger}>
        <M g={CYLINDER} m={metal('#22272b')} p={[0, 0.52, 0]} s={[0.14, 0.06, 0.14]} />
        <M g={CYLINDER} m={brass} p={[0, 0.3, 0]} s={[0.03, 0.4, 0.03]} />
        <M g={CYLINDER} m={brass} p={[0, 0.1, 0]} s={[0.17, 0.025, 0.17]} />
      </group>
      <M g={CYLINDER} m={glass('#cfeee9')} p={[0, 0.79, 0]} s={[0.17, 0.75, 0.17]} />
      {[0.62, 0.78, 0.94].map((y) => (
        <M key={y} g={TORUS} m={brass} p={[0, y, 0]} s={[0.172, 0.172, 0.05]} r={[Math.PI / 2, 0, 0]} />
      ))}
      <M g={CYLINDER} m={brass} p={[0, 1.19, 0]} s={[0.18, 0.06, 0.18]} />
      <M g={CYLINDER} m={brass} p={[0, 1.27, 0]} s={[0.05, 0.1, 0.05]} />
      <M g={CYLINDER} m={metal(STEEL)} p={[0, 1.62, 0]} s={[0.011, 0.62, 0.011]} />
      <M g={SPHERE} m={glow(accent, 2)} p={[0, 1.94, 0]} s={0.02} />
      {/* the idea: virus-like particles circling the needle */}
      <group ref={orbit} position={[0, 1.58, 0]} rotation={[0.12, 0, 0.1]}>
        {particles.map((at, index) => (
          <M key={index} g={PARTICLE} m={holoMaterial(accent, 0.75)} p={at} s={0.062} />
        ))}
        <HoloRing radius={0.44} at={[0, 0, 0]} color={accent} opacity={0.35} />
      </group>
      <HoloRing radius={0.62} at={[0, 0.03, 0]} color={accent} opacity={0.6} />
    </group>
  );
}

/* ─────────────────────── 1 · CRISPR-Cas9: blades over a helix ─────────────────────── */

function CrisprPiece({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const ease = useEase(active, reducedMotion);
  const helix = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const segment = useRef<Group>(null);
  useFrame(() => {
    const k = ease.current;
    const t = HOLO_TIME.value;
    if (helix.current) helix.current.rotation.y = t * 0.3;
    // Idle: the blades breathe. In front of the visitor: they snip.
    const snip = k * (0.5 + 0.5 * Math.sin(t * 3.2));
    const open = 0.36 + 0.03 * Math.sin(t * 0.9) - 0.26 * snip;
    if (left.current) left.current.rotation.z = open;
    if (right.current) right.current.rotation.z = -open;
    if (segment.current) {
      segment.current.position.x = 0.4 + 0.16 * k;
      segment.current.position.y = 0.66 + 0.1 * k + Math.sin(t * 1.1) * 0.025;
      segment.current.rotation.y = t * 0.6;
    }
  });

  const brass = metal(BRASS);
  const mounts = (
    <group>
      <M g={CYLINDER} m={brass} p={[0, 0.02, 0]} s={[0.44, 0.04, 0.44]} />
      <M g={CYLINDER} m={stone('#1a2224')} p={[0, 0.075, 0]} s={[0.26, 0.07, 0.26]} />
      {/* the gallows the blades hang from */}
      <M g={BOX} m={brass} p={[0, 0.9, -0.36]} s={[0.035, 1.76, 0.035]} />
      <M g={BOX} m={brass} p={[0, 1.76, -0.18]} s={[0.035, 0.035, 0.4]} />
      <M g={BOX} m={brass} p={[0, 1.6, 0]} s={[0.012, 0.32, 0.012]} />
    </group>
  );

  if (erased) {
    return (
      <group>
        {mounts}
        <Lost>
          <M g={DNA_A} m={ghostMaterial()} p={[0, 0.12, 0]} />
          <M g={DNA_B} m={ghostMaterial()} p={[0, 0.12, 0]} />
        </Lost>
      </group>
    );
  }

  const blade = (ref: React.RefObject<Group | null>, z: number) => (
    <group ref={ref} position={[0, 0, z]}>
      <M g={BLADE} m={brass} />
      {/* a hairline of light behind each blade keeps the silhouette readable against the dark wall */}
      <M g={BLADE} m={glow(accent, 1.1)} p={[0, 0, -0.005]} s={[1.22, 1.04, 0.2]} />
      <M g={BOX} m={brass} p={[0, 0.16, 0.007]} s={[0.03, 0.22, 0.014]} />
      <M g={TORUS} m={brass} p={[0, 0.34, 0.007]} s={[0.085, 0.085, 0.16]} />
    </group>
  );

  return (
    <group>
      {mounts}
      <group position={[0, 1.44, 0]} rotation={[-0.3, 0, 0]}>
        {blade(left, -0.016)}
        {blade(right, 0.002)}
        <M g={CYLINDER} m={metal(STEEL)} p={[0, 0, 0]} s={[0.022, 0.05, 0.022]} r={[Math.PI / 2, 0, 0]} />
      </group>
      {/* the idea: the strand, and the one segment lifted out of it */}
      <group ref={helix} position={[0, 0.12, 0]} scale={[1, 0.8, 1]}>
        <M g={DNA_A} m={holoMaterial(accent, 0.85)} />
        <M g={DNA_B} m={holoMaterial(accent, 0.85)} />
        {quality === 'full' ? <Instances geometry={CYLINDER} material={holoMaterial(accent, 0.4)} matrices={DNA_RUNGS} /> : null}
      </group>
      <HoloRing radius={0.25} at={[0, 0.66, 0]} color="#ffffff" opacity={0.5} />
      <group ref={segment} position={[0.4, 0.66, 0]}>
        <M g={CYLINDER} m={glow('#eafffb', 1.8)} s={[0.02, 0.3, 0.02]} r={[0, 0, Math.PI / 2]} />
        <M g={SPHERE} m={glow(accent, 2.2)} p={[-0.15, 0, 0]} s={0.036} />
        <M g={SPHERE} m={glow(accent, 2.2)} p={[0.15, 0, 0]} s={0.036} />
      </group>
      <HoloRing radius={0.62} at={[0, 0.03, 0]} color={accent} opacity={0.6} />
    </group>
  );
}

/* ─────────────────────── 2 · mRNA vaccines: a strand through a capsule ─────────────────────── */

const SPIKE_X = [0.42, 0.52, 0.62, 0.72, 0.82];

function MrnaPiece({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const ease = useEase(active, reducedMotion);
  const ribbon = useRef<Mesh>(null);
  const core = useRef<Mesh>(null);
  const spikes = useRef<Group>(null);
  useFrame(() => {
    const k = ease.current;
    const t = HOLO_TIME.value;
    if (ribbon.current) ribbon.current.rotation.x = -t * (0.5 + 1.1 * k);
    if (core.current) core.current.scale.setScalar(0.1 + 0.02 * Math.sin(t * 2.1) + 0.05 * k);
    const row = spikes.current;
    if (row) {
      for (let index = 0; index < row.children.length; index += 1) {
        const wave = 0.5 + 0.5 * Math.sin(t * (1.4 + 1.6 * k) - index * 0.9);
        row.children[index]?.scale.setScalar(0.75 + 0.25 * wave + 0.35 * k * wave);
      }
    }
  });

  const brass = metal(BRASS);
  const mounts = (
    <group>
      <M g={BOX} m={stone('#1a2224')} p={[0, 0.04, 0]} s={[1.7, 0.08, 0.5]} />
      <M g={CYLINDER} m={brass} p={[-0.35, 0.4, 0]} s={[0.02, 0.66, 0.02]} />
      <M g={TORUS} m={brass} p={[-0.35, 1.05, 0]} s={[0.325, 0.325, 0.16]} r={[0, Math.PI / 2, 0]} />
      <M g={CYLINDER} m={brass} p={[0.62, 0.44, 0]} s={[0.018, 0.72, 0.018]} />
      <M g={BOX} m={brass} p={[0.62, 0.81, 0]} s={[0.56, 0.025, 0.07]} />
    </group>
  );

  if (erased) {
    return (
      <group>
        {mounts}
        <Lost>
          <M g={SPHERE} m={ghostMaterial()} p={[-0.35, 1.05, 0]} s={[0.36, 0.3, 0.3]} />
          <M g={RIBBON} m={ghostMaterial()} p={[0, 1.05, 0]} />
        </Lost>
      </group>
    );
  }

  return (
    <group>
      {mounts}
      <mesh ref={core} geometry={SPHERE} material={glow(accent, 1.6)} position={[-0.35, 1.05, 0]} scale={0.1} />
      <mesh ref={ribbon} geometry={RIBBON} material={glow(accent, 1.25)} position={[0, 1.05, 0]} />
      <M g={SPHERE} m={glass('#cfeee9')} p={[-0.35, 1.05, 0]} s={[0.36, 0.3, 0.3]} />
      {quality === 'full' ? <M g={SPHERE} m={holoMaterial(accent, 0.18)} p={[-0.35, 1.05, 0]} s={[0.38, 0.32, 0.32]} /> : null}
      {/* the row of spikes the strand is read into */}
      <group ref={spikes}>
        {SPIKE_X.map((x) => (
          <group key={x} position={[x, 0.82, 0]}>
            <M g={CYLINDER} m={metal(STEEL)} p={[0, 0.1, 0]} s={[0.008, 0.2, 0.008]} />
            <M g={PARTICLE} m={glow(accent, 1.7)} p={[0, 0.23, 0]} s={0.042} />
          </group>
        ))}
      </group>
      <HoloRing radius={0.42} at={[-0.35, 0.1, 0]} color={accent} opacity={0.5} />
    </group>
  );
}

/* ─────────────────────── 3 · The malaria vaccine: a mosquito under glass ─────────────────────── */

const LEG_ANGLES = [-0.6, 0, 0.6];

function Mosquito({ body, wing }: { body: Material; wing: Material }) {
  return (
    <group scale={1.7} rotation={[0, 0.5, 0.12]}>
      <M g={SPHERE} m={body} s={[0.04, 0.035, 0.035]} />
      <M g={SPHERE} m={body} p={[-0.1, -0.012, 0]} s={[0.085, 0.022, 0.022]} r={[0, 0, 0.18]} />
      <M g={SPHERE} m={body} p={[0.052, 0.006, 0]} s={0.02} />
      <M g={CYLINDER} m={body} p={[0.11, -0.014, 0]} s={[0.003, 0.11, 0.003]} r={[0, 0, Math.PI / 2 + 0.3]} />
      <M g={PLANE} m={wing} p={[-0.05, 0.04, 0.06]} s={[0.17, 0.05, 1]} r={[-1.1, 0.35, 0]} />
      <M g={PLANE} m={wing} p={[-0.05, 0.04, -0.06]} s={[0.17, 0.05, 1]} r={[1.1, -0.35, 0]} />
      {LEG_ANGLES.map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <M g={CYLINDER} m={body} p={[0, -0.05, 0.055]} s={[0.0025, 0.15, 0.0025]} r={[0.75, 0, 0]} />
          <M g={CYLINDER} m={body} p={[0, -0.05, -0.055]} s={[0.0025, 0.15, 0.0025]} r={[-0.75, 0, 0]} />
        </group>
      ))}
    </group>
  );
}

function MalariaPiece({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const ease = useEase(active, reducedMotion);
  const shellA = useRef<Mesh>(null);
  const shellB = useRef<Mesh>(null);
  const shield = useRef<Group>(null);
  useFrame(() => {
    const k = ease.current;
    const t = HOLO_TIME.value;
    // Idle: the shield stands ajar and breathes. In front of the visitor: it closes.
    const open = (1 - k) * (0.5 + 0.12 * Math.sin(t * 0.9));
    if (shellA.current) shellA.current.rotation.y = open;
    if (shellB.current) shellB.current.rotation.y = Math.PI - open;
    if (shield.current) shield.current.rotation.y = t * 0.12;
  });

  const brass = metal(BRASS);
  const wood = stone('#9a744c');
  const stool = (
    <group position={[0.44, 0, 0.05]}>
      <M g={CYLINDER} m={wood} p={[0, 0.36, 0]} s={[0.17, 0.045, 0.17]} />
      {[0, 1, 2].map((index) => {
        const angle = (index / 3) * Math.PI * 2 + 0.5;
        return (
          <M
            key={index}
            g={CYLINDER}
            m={wood}
            p={[0.12 * Math.cos(angle), 0.17, 0.12 * Math.sin(angle)]}
            s={[0.018, 0.36, 0.018]}
            r={[0.16 * Math.sin(angle), 0, -0.16 * Math.cos(angle)]}
          />
        );
      })}
    </group>
  );
  const mounts = (
    <group>
      <M g={CYLINDER} m={brass} p={[-0.4, 0.03, 0]} s={[0.4, 0.06, 0.4]} />
      <M g={CYLINDER} m={brass} p={[-0.4, 0.2, 0]} s={[0.006, 0.3, 0.006]} />
      <M g={CYLINDER} m={brass} p={[0.44, 0.01, 0.05]} s={[0.3, 0.02, 0.3]} />
    </group>
  );

  if (erased) {
    // The glass is empty and the stool stands unguarded.
    return (
      <group>
        {mounts}
        {stool}
        <Lost>
          <M g={DOME} m={ghostMaterial()} p={[-0.4, 0.36, 0]} s={0.37} />
          <M g={DOME} m={ghostMaterial()} p={[0.44, 0.02, 0.05]} s={[0.4, 0.62, 0.4]} />
        </Lost>
      </group>
    );
  }

  return (
    <group>
      {mounts}
      {stool}
      <group position={[-0.4, 0.42, 0]}>
        <Mosquito body={glow('#eafffb', 1.25)} wing={holoMaterial('#ffffff', 0.5)} />
      </group>
      <M g={CYLINDER} m={glass('#cfeee9')} p={[-0.4, 0.21, 0]} s={[0.37, 0.3, 0.37]} />
      <M g={DOME} m={glass('#cfeee9')} p={[-0.4, 0.36, 0]} s={0.37} />
      <M g={SPHERE} m={brass} p={[-0.4, 0.75, 0]} s={0.035} />
      {/* the idea: a shield of light closing around the child's place */}
      <group ref={shield} position={[0.44, 0.02, 0.05]} scale={[0.4, 0.62, 0.4]}>
        <mesh ref={shellA} geometry={HALF_SHELL} material={holoMaterial(accent, 0.5)} />
        <mesh ref={shellB} geometry={HALF_SHELL} material={holoMaterial(accent, 0.5)} />
      </group>
      <HoloRing radius={0.4} at={[0.44, 0.04, 0.05]} color={accent} opacity={0.8} />
      {quality === 'full' ? <HoloRing radius={0.3} at={[0.44, 0.5, 0.05]} color={accent} opacity={0.3} /> : null}
    </group>
  );
}

/* ───────────────────────────────── Decor ───────────────────────────────── */

const ROOM = { halfWidth: 8, depth: 24, height: 7 };

const RIB_MATRICES = (() => {
  const out: Matrix4[] = [];
  const identity = new Quaternion();
  const scale = new Vector3(0.42, 5.2, 0.06);
  for (const side of [-1, 1]) {
    for (let z = -2; z >= -22; z -= 1.25) out.push(new Matrix4().compose(new Vector3(side * 7.74, 2.95, z), identity, scale));
  }
  return out;
})();

const RIB_EDGE_MATRICES = (() => {
  const identity = new Quaternion();
  const scale = new Vector3(0.012, 5.2, 0.012);
  const position = new Vector3();
  return RIB_MATRICES.map((matrix) => {
    position.setFromMatrixPosition(matrix);
    position.x -= Math.sign(position.x) * 0.215;
    return new Matrix4().compose(position.clone(), identity, scale);
  });
})();

/** The heartbeat that travels along the skirting: an ECG trace with a moving bright head. */
const PULSE_LINE = new ShaderMaterial({
  uniforms: { uTime: HOLO_TIME, uColor: { value: new Color(ROOM_ACCENT) } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform vec3 uColor;
    varying vec2 vUv;
    float bump(float p, float at, float width) {
      float d = (p - at) / width;
      return exp(-d * d);
    }
    void main() {
      float p = fract(vUv.x * 8.0);
      float trace = 0.07 * bump(p, 0.22, 0.03) - 0.09 * bump(p, 0.37, 0.012) + 0.4 * bump(p, 0.4, 0.013)
        - 0.15 * bump(p, 0.435, 0.012) + 0.1 * bump(p, 0.6, 0.04);
      float line = smoothstep(0.07, 0.0, abs(vUv.y - 0.3 - trace));
      float head = fract(uTime / 6.0) * 1.5 - 0.25;
      float behind = head - vUv.x;
      float trail = behind > 0.0 ? exp(-behind * 7.0) : 0.0;
      float alpha = line * (0.14 + 1.5 * trail);
      gl_FragColor = vec4(uColor * (1.0 + 1.5 * trail), alpha);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  side: DoubleSide,
  toneMapped: false,
});

function HelixColumn({ at, quality }: { at: V3; quality: RoomProps['quality'] }) {
  const spin = useRef<Group>(null);
  useFrame(() => {
    if (spin.current) spin.current.rotation.y = HOLO_TIME.value * 0.22;
  });
  return (
    <group position={at}>
      <M g={CYLINDER} m={stone('#101c1d')} p={[0, 0.07, 0]} s={[0.5, 0.14, 0.5]} />
      <M g={CYLINDER} m={glow(ROOM_ACCENT, 1.1)} p={[0, 0.145, 0]} s={[0.36, 0.01, 0.36]} />
      <group ref={spin} position={[0, 0.2, 0]}>
        <M g={COLUMN_A} m={glow(ROOM_ACCENT, 1.25)} />
        <M g={COLUMN_B} m={glow('#d8fff8', 0.9)} />
        <Instances geometry={CYLINDER} material={glow(ROOM_ACCENT, 0.45)} matrices={COLUMN_RUNGS} />
      </group>
      {quality === 'full' ? <HoloBeam radius={0.46} height={5.5} at={[0, 0.15, 0]} color={ROOM_ACCENT} opacity={0.07} /> : null}
    </group>
  );
}

const PANEL_BASE = new Color('#9ff0e2');

function HealthDecor({ active, quality }: RoomProps) {
  const panel = useMemo(() => {
    const material = new MeshBasicMaterial({ color: PANEL_BASE.clone().multiplyScalar(0.3), side: DoubleSide });
    material.toneMapped = false;
    return material;
  }, []);
  useLayoutEffect(() => () => panel.dispose(), [panel]);
  useFrame(() => {
    if (!active) return;
    // A resting heartbeat: two soft beats, then a pause.
    const phase = (HOLO_TIME.value % 1.7) / 1.7;
    const first = (phase - 0.1) / 0.06;
    const second = (phase - 0.3) / 0.08;
    const beat = Math.exp(-first * first) + 0.6 * Math.exp(-second * second);
    panel.color.copy(PANEL_BASE).multiplyScalar(0.26 + 0.3 * beat);
  });

  const { halfWidth, depth, height } = ROOM;
  return (
    <group>
      {/* frosted glass ribs along both walls, each with a hairline of light on its edge */}
      <Instances geometry={BOX} material={glass('#bfeee6')} matrices={RIB_MATRICES} />
      <Instances geometry={BOX} material={glow(ROOM_ACCENT, 0.5)} matrices={RIB_EDGE_MATRICES} />
      {/* the heartbeat along the skirting */}
      <M g={PLANE} m={PULSE_LINE} p={[-halfWidth + 0.07, 0.42, -depth / 2]} s={[depth - 1, 0.7, 1]} r={[0, Math.PI / 2, 0]} />
      <M g={PLANE} m={PULSE_LINE} p={[halfWidth - 0.07, 0.42, -depth / 2]} s={[depth - 1, 0.7, 1]} r={[0, Math.PI / 2, 0]} />
      {/* the ceiling panel that pulses with it */}
      <M g={PLANE} m={panel} p={[0, height - 0.12, -depth / 2]} s={[4.2, 13, 1]} r={[Math.PI / 2, 0, 0]} />
      <M g={BOX} m={metal('#cfe9e4')} p={[0, height - 0.09, -depth / 2]} s={[4.5, 0.05, 13.3]} />
      {/* double helix columns flanking the gate */}
      <HelixColumn at={[-3.5, 0, -depth + 1.7]} quality={quality} />
      <HelixColumn at={[3.5, 0, -depth + 1.7]} quality={quality} />
    </group>
  );
}

/** The four pieces of the health room, by slot, and its set dressing. */
export const healthArt: TopicArt = {
  pieces: [SyringePiece, CrisprPiece, MrnaPiece, MalariaPiece],
  Decor: HealthDecor,
};
