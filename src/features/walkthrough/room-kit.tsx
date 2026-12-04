import {
  BoxGeometry,
  Color,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Material,
} from 'three';
import { metricBox } from './room-textures';

/*
 * Shared building blocks for the walkthrough rooms. Untextured boxes share one unit geometry
 * scaled per mesh; textured boxes get a cached geometry with UVs in metres so their texture keeps
 * its scale. Materials are shared per finish. They live for the page's lifetime: R3F does not
 * dispose objects passed in as props.
 */

export type Vec3 = [number, number, number];

export const unitBox = new BoxGeometry(1, 1, 1);

export function standard(color: string, roughness: number, metalness = 0, extra: Partial<MeshStandardMaterial> = {}) {
  return Object.assign(new MeshStandardMaterial({ color, roughness, metalness }), extra);
}

export function glow(color: string) {
  // Light sources read as light: skip tone mapping so they stay bright against the darker room.
  return new MeshBasicMaterial({ color: new Color(color), toneMapped: false });
}

export const finishes = {
  seam: standard('#3e3a31', 0.8),
  wallShadow: standard('#121c17', 0.92),
  brassDark: standard('#7c6236', 0.4, 0.8),
  ceiling: standard('#141f1a', 0.94),
  lamp: glow('#ffe1a8'),
  lampWarm: glow('#f2c17e'),
  solarFrame: standard('#aa9b79', 0.45, 0.4),
  solarGlass: standard('#0d1d2b', 0.18, 0.3),
  solarCell: standard('#2f5b7d', 0.22, 0.45, { emissive: new Color('#0e2234'), emissiveIntensity: 0.6 }),
  modelBase: standard('#465449', 0.7),
  modelRoof: standard('#38596d', 0.5, 0.2),
  modelLight: standard('#d2c4a4', 0.6),
  modelGreen: standard('#93b9a2', 0.6),
  turbine: standard('#e9ecdc', 0.4),
  soil: standard('#4a3a29', 0.95),
  crop: standard('#7fae5a', 0.7, 0, { emissive: new Color('#1d3312'), emissiveIntensity: 0.4 }),
  tractor: standard('#b5462f', 0.45, 0.25),
  tyre: standard('#1d1f1c', 0.85),
  glass: standard('#cfe7dd', 0.08, 0, { transparent: true, opacity: 0.18, depthWrite: false }),
  hologram: standard('#66dcb4', 0.3, 0, {
    emissive: new Color('#2b9c74'),
    emissiveIntensity: 0.9,
    flatShading: true,
  }),
} satisfies Record<string, Material>;

export type Finish = keyof typeof finishes;

export function Block({
  position,
  size,
  finish,
  material,
  rotation,
  shadows = true,
  cast = false,
}: {
  position: Vec3;
  size: Vec3;
  /** A shared untextured finish, or `material` for a textured one. */
  finish?: Finish;
  material?: Material;
  rotation?: Vec3;
  shadows?: boolean;
  /** Cast into the shadow maps. Only objects whose shadows land somewhere visible do. */
  cast?: boolean;
}) {
  const surface = material ?? finishes[finish ?? 'wallShadow'];
  // A textured surface needs UVs in metres; a plain one can share the scaled unit box.
  const textured = surface instanceof MeshStandardMaterial && surface.map !== null;
  return (
    <mesh
      geometry={textured ? metricBox(size) : unitBox}
      material={surface}
      position={position}
      rotation={rotation}
      scale={textured ? 1 : size}
      castShadow={shadows && cast}
      receiveShadow={shadows}
    />
  );
}
