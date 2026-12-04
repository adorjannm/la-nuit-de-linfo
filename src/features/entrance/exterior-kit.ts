import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SRGBColorSpace,
  type Texture,
} from 'three';
import { roomSurfaces } from '@/features/walkthrough/room-textures';
import { FRIEZE_TEXT } from './frieze-text';

/*
 * Materials and textures for the museum's exterior. Stone, limestone and brass reuse the
 * rooms' procedural surfaces so the building outside is made of what its galleries are made
 * of. All original code, no downloaded images.
 */

/** Night colours shared by the sky, the fog and the page behind the canvas. */
export const NIGHT = {
  zenith: '#04080a',
  sky: '#0b1513',
  horizon: '#1d2c2a',
  fog: '#101a18',
  lamp: '#ffe1a8',
  warm: '#f2c17e',
  moon: '#a9c3cf',
  bolt: '#dff4ff',
  thunder: '#bfeee0',
} as const;

/** Light sources read as light: they skip tone mapping, so they stay bright against the night. */
export function glowMaterial(color: string) {
  return new MeshBasicMaterial({ color: new Color(color), toneMapped: false });
}

/** A soft round halo, white at the centre: drawn additively for lamp heads and light pools. */
let halo: Texture | null = null;
export function haloTexture() {
  if (halo) return halo;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgb(255,255,255)');
    gradient.addColorStop(0.25, 'rgb(150,150,150)');
    gradient.addColorStop(0.6, 'rgb(40,40,40)');
    gradient.addColorStop(1, 'rgb(0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  halo = new CanvasTexture(canvas);
  halo.colorSpace = SRGBColorSpace;
  return halo;
}

/** An additive glow in `color`, scaled by `strength`. */
export function haloMaterial(color: string, strength: number) {
  return new MeshBasicMaterial({
    color: new Color(color).multiplyScalar(strength),
    map: haloTexture(),
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}

/**
 * Carved letters for the frieze, as a transparent overlay: dark cut faces with a lit lower lip,
 * since the floodlights shine from below. Drawn once the museum serif has loaded, so the
 * building and the page use the same lettering.
 */
export function inscriptionTexture(width: number, height: number, onReady: () => void): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;

  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-museum-serif').trim() || 'serif';
  const draw = () => {
    const context = canvas.getContext('2d');
    if (!context) return;
    const size = Math.round(height * 0.62);
    context.clearRect(0, 0, width, height);
    context.font = `500 ${size}px ${family}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    if ('letterSpacing' in context) context.letterSpacing = `${Math.round(size * 0.22)}px`;
    const x = width / 2;
    const y = height / 2 + size * 0.04;
    // The lower lip of each cut catches the floodlight; the cut itself sits in shadow.
    context.fillStyle = 'rgba(255, 240, 210, 0.55)';
    context.fillText(FRIEZE_TEXT, x, y + size * 0.045);
    context.fillStyle = 'rgba(52, 40, 26, 0.92)';
    context.fillText(FRIEZE_TEXT, x, y);
    texture.needsUpdate = true;
    onReady();
  };
  // Draw at once with whatever is available, then again when the museum serif is ready.
  draw();
  document.fonts?.load(`500 ${Math.round(height * 0.62)}px ${family}`, FRIEZE_TEXT).then(draw, () => undefined);
  return texture;
}

/** Textured exterior materials. `lite` uses the half-resolution room surfaces. */
export function exteriorMaterials(lite: boolean) {
  const maps = roomSurfaces(lite);
  return {
    plaza: new MeshStandardMaterial({
      color: '#6f6656',
      map: maps.floor.map,
      roughness: 1,
      roughnessMap: maps.floor.detail,
      bumpMap: maps.floor.detail,
      bumpScale: -1.2,
    }),
    stone: new MeshStandardMaterial({
      color: '#d6c6a4',
      map: maps.travertine.map,
      roughness: 0.7,
      bumpMap: maps.travertine.detail,
      bumpScale: 0.6,
    }),
    stoneShade: new MeshStandardMaterial({
      color: '#9e917a',
      map: maps.travertine.map,
      roughness: 0.78,
      bumpMap: maps.travertine.detail,
      bumpScale: 0.6,
    }),
    // The cella wall is the rooms' plaster in their deep green, kept in shadow behind the columns.
    cella: new MeshStandardMaterial({
      color: '#2c3d33',
      map: maps.plaster.map,
      roughness: 0.92,
      bumpMap: maps.plaster.detail,
      bumpScale: 0.8,
    }),
    roof: new MeshStandardMaterial({ color: '#2a2720', roughness: 0.85 }),
    brass: new MeshStandardMaterial({
      color: '#c09a5c',
      map: maps.brushed.map,
      metalness: 0.88,
      roughness: 1,
      roughnessMap: maps.brushed.detail,
    }),
    // Weathered bronze: verdigris green with the travertine's pits as corrosion.
    bronze: new MeshStandardMaterial({
      color: '#5e8a77',
      metalness: 0.55,
      roughness: 0.48,
      bumpMap: maps.travertine.detail,
      bumpScale: 1.4,
      flatShading: true,
    }),
    bronzeDark: new MeshStandardMaterial({
      color: '#3d5f51',
      metalness: 0.5,
      roughness: 0.6,
      flatShading: true,
    }),
    cypress: new MeshStandardMaterial({ color: '#1b3125', roughness: 0.95, flatShading: true }),
    bark: new MeshStandardMaterial({ color: '#2a2219', roughness: 0.95 }),
    shadow: new MeshStandardMaterial({ color: '#0c1210', roughness: 0.95 }),
  };
}

export type ExteriorMaterials = ReturnType<typeof exteriorMaterials>;
