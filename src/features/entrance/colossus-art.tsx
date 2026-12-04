import { memo, useEffect, useMemo } from 'react';
import {
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  IcosahedronGeometry,
  OctahedronGeometry,
  Quaternion,
  Shape,
  Vector3,
  type Material,
  type MeshBasicMaterial,
} from 'three';
import { Block, type Vec3 } from '@/features/walkthrough/room-kit';
import type { ExteriorMaterials } from './exterior-kit';

/*
 * The colossus behind the museum: an abstract Zeus in weathered bronze, raising a thunderbolt
 * over the temple and holding his other hand out above its roof. Original geometry built from
 * low-segment, flat-shaded primitives, so it reads as a sculpture rather than a figure.
 *
 * Modelled at human scale (1.85 m, feet at y = 0, facing +z) and scaled up as a whole.
 */

export const COLOSSUS_SCALE = 21;
export const COLOSSUS_Z = -27;
const PEDESTAL = 3.2;
/** Where the thunderbolt sits in model space: in the raised right hand. */
const BOLT_AT: Vec3 = [-0.45, 2.15, 0.03];
/** Model space to world space. */
function world([x, y, z]: Vec3): Vec3 {
  return [x * COLOSSUS_SCALE, PEDESTAL + y * COLOSSUS_SCALE, COLOSSUS_Z + z * COLOSSUS_SCALE];
}
/** The thunderbolt in world space, for the light it gives off. */
export const BOLT_WORLD = world(BOLT_AT);
/** The chest, for aiming the uplight. */
export const CHEST_WORLD = world([0, 1.45, 0]);

const UP = new Vector3(0, 1, 0);
const SEGMENTS = 7;

/** A tapered limb between two joints: a faceted frustum, wider at `from`. */
function Limb({ from, to, radius, material }: { from: Vec3; to: Vec3; radius: [number, number]; material: Material }) {
  const { geometry, position, quaternion } = useMemo(() => {
    const start = new Vector3(...from);
    const end = new Vector3(...to);
    const direction = end.clone().sub(start);
    const length = direction.length();
    return {
      geometry: new CylinderGeometry(radius[1], radius[0], length, SEGMENTS, 1),
      position: start.clone().add(end).multiplyScalar(0.5),
      quaternion: new Quaternion().setFromUnitVectors(UP, direction.normalize()),
    };
  }, [from, to, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} position={position} quaternion={quaternion} castShadow receiveShadow />;
}

/** Curls ring the brow, from temple to temple across the front. */
const CURLS: Vec3[] = Array.from({ length: 9 }, (_, curl) => {
  const angle = -1.75 + (curl / 8) * 3.5;
  return [Math.sin(angle) * 0.098, 1.85 + Math.cos(angle) * 0.012, 0 + Math.cos(angle) * 0.088];
});

const joint = new IcosahedronGeometry(1, 0);
const skull = new IcosahedronGeometry(1, 1);

function Joint({ at, size, material }: { at: Vec3; size: number | Vec3; material: Material }) {
  return <mesh geometry={joint} material={material} position={at} scale={size} castShadow receiveShadow />;
}

/** A frustum for the trunk, flattened front to back. */
function Trunk({ y, height, radius, depth, material }: {
  y: number;
  height: number;
  radius: [number, number];
  depth: number;
  material: Material;
}) {
  const geometry = useMemo(() => new CylinderGeometry(radius[1], radius[0], height, SEGMENTS, 1), [height, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} position={[0, y, 0]} scale={[1, 1, depth]} castShadow receiveShadow />;
}

/** The thunderbolt: a spindle of light with a zig-zag blade crossed through it. */
function boltGeometry(): BufferGeometry[] {
  const blade = new Shape();
  blade.moveTo(0.03, 0.34);
  blade.lineTo(-0.06, 0.05);
  blade.lineTo(0.005, 0.05);
  blade.lineTo(-0.035, -0.34);
  blade.lineTo(0.06, -0.03);
  blade.lineTo(-0.005, -0.03);
  blade.closePath();
  const extruded = new ExtrudeGeometry(blade, { depth: 0.014, bevelEnabled: false });
  extruded.translate(0, 0, -0.007);
  const spindle = new OctahedronGeometry(1, 0);
  spindle.scale(0.032, 0.36, 0.032);
  return [extruded, spindle];
}

function Thunderbolt({ core, halo }: { core: MeshBasicMaterial; halo: MeshBasicMaterial }) {
  const [blade, spindle] = useMemo(() => boltGeometry(), []);
  useEffect(() => () => {
    blade.dispose();
    spindle.dispose();
  }, [blade, spindle]);
  return (
    <group position={BOLT_AT} rotation={[0.1, 0, 0.32]}>
      <mesh geometry={spindle} material={core} />
      <mesh geometry={blade} material={core} />
      <mesh geometry={blade} material={core} rotation-y={Math.PI / 2} />
      {/* A halo a little in front of the bolt, facing the plaza. */}
      <mesh material={halo} position={[0, 0, 0.12]} rotation-z={-0.32}>
        <planeGeometry args={[0.75, 1.1]} />
      </mesh>
    </group>
  );
}

export interface ColossusArtProps {
  materials: ExteriorMaterials;
  boltCore: MeshBasicMaterial;
  boltHalo: MeshBasicMaterial;
}

export const ColossusArt = memo(function ColossusArt({ materials, boltCore, boltHalo }: ColossusArtProps) {
  const bronze = materials.bronze;
  const dark = materials.bronzeDark;
  return (
    <group position={[0, 0, COLOSSUS_Z]}>
      {/* The pedestal, mostly hidden behind the temple. */}
      <Block position={[0, PEDESTAL / 2, 0]} size={[15, PEDESTAL, 12]} material={materials.stoneShade} />
      <group position={[0, PEDESTAL, 0]} scale={COLOSSUS_SCALE}>
        {/* Legs in contrapposto: weight on the right, the left knee eased forward. */}
        <Limb from={[-0.11, 0.98, 0]} to={[-0.12, 0.53, 0]} radius={[0.1, 0.07]} material={bronze} />
        <Limb from={[-0.12, 0.53, 0]} to={[-0.12, 0.08, -0.02]} radius={[0.07, 0.05]} material={bronze} />
        <Limb from={[0.11, 0.98, 0]} to={[0.15, 0.54, 0.07]} radius={[0.1, 0.07]} material={bronze} />
        <Limb from={[0.15, 0.54, 0.07]} to={[0.17, 0.08, 0.02]} radius={[0.07, 0.05]} material={bronze} />
        {([[-0.12, -0.01], [0.17, 0.04]] as const).map(([x, z]) => (
          <Block key={x} position={[x, 0.04, z + 0.06]} size={[0.1, 0.08, 0.26]} material={bronze} />
        ))}

        {/* The himation wrapped at the hips and falling to the knees. */}
        <Trunk y={0.86} height={0.46} radius={[0.27, 0.19]} depth={0.78} material={dark} />
        <Trunk y={1.08} height={0.18} radius={[0.18, 0.165]} depth={0.7} material={bronze} />
        {/* Abdomen and chest: a heroic taper to the shoulders. */}
        <Trunk y={1.26} height={0.22} radius={[0.155, 0.19]} depth={0.68} material={bronze} />
        <Trunk y={1.47} height={0.22} radius={[0.2, 0.245]} depth={0.6} material={bronze} />
        {([-1, 1] as const).map((side) => (
          <Joint key={side} at={[side * 0.09, 1.46, 0.105]} size={[0.11, 0.075, 0.055]} material={bronze} />
        ))}
        {/* The cloak's end, thrown over the left shoulder and across the chest. */}
        <Block position={[0.05, 1.34, 0.13]} rotation={[0.08, 0, 0.62]} size={[0.07, 0.56, 0.03]} material={dark} />
        <Block position={[0.25, 1.32, -0.06]} rotation={[0.1, 0, -0.08]} size={[0.11, 0.5, 0.04]} material={dark} />

        {/* Neck and head: a bearded, wreathed face, the eyes left blank like weathered bronze. */}
        <Limb from={[0, 1.58, 0]} to={[0, 1.7, 0.01]} radius={[0.075, 0.06]} material={bronze} />
        <mesh geometry={skull} material={bronze} position={[0, 1.785, 0.012]} scale={[0.098, 0.118, 0.105]} castShadow />
        <mesh geometry={skull} material={dark} position={[0, 1.81, -0.02]} scale={[0.106, 0.112, 0.104]} castShadow />
        <mesh material={dark} position={[0, 1.7, 0.055]} rotation-x={Math.PI + 0.25} castShadow>
          <coneGeometry args={[0.08, 0.17, 6]} />
        </mesh>
        <Joint at={[0, 1.775, 0.11]} size={[0.018, 0.03, 0.02]} material={bronze} />
        {/* A wreath of curls around the brow. */}
        {CURLS.map(([x, y, z]) => (
          <Joint key={`${x}:${z}`} at={[x, y, z]} size={0.034} material={dark} />
        ))}

        {/* Right arm raised high with the thunderbolt. */}
        <Joint at={[-0.25, 1.56, 0]} size={0.088} material={bronze} />
        <Limb from={[-0.25, 1.57, 0]} to={[-0.42, 1.83, -0.02]} radius={[0.075, 0.06]} material={bronze} />
        <Joint at={[-0.42, 1.83, -0.02]} size={0.058} material={bronze} />
        <Limb from={[-0.42, 1.83, -0.02]} to={[-0.45, 2.09, 0.02]} radius={[0.058, 0.045]} material={bronze} />
        <Joint at={[-0.45, 2.12, 0.03]} size={[0.05, 0.06, 0.05]} material={bronze} />
        <Thunderbolt core={boltCore} halo={boltHalo} />

        {/* Left arm held out over the temple, palm down, the cloak hanging from the forearm. */}
        <Joint at={[0.25, 1.56, 0]} size={0.088} material={bronze} />
        <Limb from={[0.25, 1.56, 0]} to={[0.37, 1.36, 0.14]} radius={[0.075, 0.06]} material={bronze} />
        <Joint at={[0.37, 1.36, 0.14]} size={0.058} material={bronze} />
        <Limb from={[0.37, 1.36, 0.14]} to={[0.41, 1.3, 0.4]} radius={[0.058, 0.045]} material={bronze} />
        <Block position={[0.415, 1.29, 0.46]} rotation={[0.1, 0.1, 0]} size={[0.085, 0.025, 0.12]} material={bronze} />
        <Block position={[0.39, 1.16, 0.26]} rotation={[0.05, 0.25, 0.04]} size={[0.13, 0.32, 0.025]} material={dark} />
      </group>
    </group>
  );
});
