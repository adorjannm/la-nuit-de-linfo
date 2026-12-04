import {
  BoxGeometry,
  Color,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Material,
} from 'three';
import { metricBox } from './room-textures';

/*
 * Shared building blocks for the room shell and for room contents. Untextured boxes share one
 * unit geometry scaled per mesh; textured boxes get a cached geometry with UVs in metres so their
 * texture keeps its scale. Materials are shared per finish. They live for the page's lifetime:
 * R3F does not dispose objects passed in as props.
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
