/**
 * Shared, cached PBR materials and unit geometries of the museum kit.
 * Every factory returns the same instance for the same arguments: never mutate or dispose a
 * returned material; call `disposeKitMaterials()` when the whole tour unmounts.
 */
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  type Material,
  type Texture,
} from 'three';

export type V3 = [number, number, number];

/** Unit geometries shared by the whole kit: scale the mesh instead of making new ones. */
export const BOX = new BoxGeometry(1, 1, 1);
export const PLANE = new PlaneGeometry(1, 1);
export const DISC = new CircleGeometry(1, 48);
/** Open unit cone of light: radius 1 at the bottom, 0.15 at the top, height 1. */
export const CONE = new CylinderGeometry(0.15, 1, 1, 32, 1, true);
export const CYLINDER = new CylinderGeometry(1, 1, 1, 40);

const cache = new Map<string, Material>();
let grain: Texture | null = null;

/** Soft procedural blotches used as a roughness map so large surfaces never read as flat plastic. */
function grainTexture(): Texture | null {
  if (grain || typeof document === 'undefined') return grain;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#9a9a9a';
  context.fillRect(0, 0, size, size);
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let index = 0; index < 900; index += 1) {
    const shade = 110 + Math.floor(random() * 110);
    context.fillStyle = `rgba(${shade},${shade},${shade},0.22)`;
    const radius = 2 + random() * 18;
    context.beginPath();
    context.ellipse(random() * size, random() * size, radius * (1 + random() * 3), radius, random() * Math.PI, 0, Math.PI * 2);
    context.fill();
  }
  grain = new CanvasTexture(canvas);
  grain.wrapS = RepeatWrapping;
  grain.wrapT = RepeatWrapping;
  grain.repeat.set(3, 3);
  return grain;
}

function cached<T extends Material>(key: string, make: () => T): T {
  const hit = cache.get(key);
  if (hit) return hit as T;
  const material = make();
  cache.set(key, material);
  return material;
}

/** Polished dark stone: floors and plinths. */
export function stone(color: string): MeshStandardMaterial {
  return cached(`stone:${color}`, () => new MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.35, roughnessMap: grainTexture() }));
}

/** Matt wall finish tinted by the room's `theme.wall`. */
export function wallFinish(color: string): MeshStandardMaterial {
  return cached(`wall:${color}`, () => new MeshStandardMaterial({ color, roughness: 0.92, metalness: 0.05, roughnessMap: grainTexture() }));
}

/** Brushed metal trim (brass by default through `theme.trim`). */
export function metal(color: string): MeshStandardMaterial {
  return cached(`metal:${color}`, () => new MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.9, roughnessMap: grainTexture() }));
}

/** Smoked glass for panels and cases. */
export function glass(tint = '#9fb4c4'): MeshStandardMaterial {
  return cached(
    `glass:${tint}`,
    () => new MeshStandardMaterial({ color: tint, roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false, side: DoubleSide }),
  );
}

/** Emissive, not tone mapped: `strength` above 1 blooms. */
export function glow(color: string, strength = 2): MeshBasicMaterial {
  return cached(`glow:${color}:${strength}`, () => {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(strength), side: DoubleSide });
    material.toneMapped = false;
    return material;
  });
}

/** Faint additive light (cones, shafts, floor spill). */
export function haze(color: string, opacity = 0.06): MeshBasicMaterial {
  return cached(`haze:${color}:${opacity}`, () => {
    const material = new MeshBasicMaterial({ color, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
    material.toneMapped = false;
    return material;
  });
}

export function disposeKitMaterials(): void {
  cache.forEach((material) => material.dispose());
  cache.clear();
  grain?.dispose();
  grain = null;
}
