import {
  BoxGeometry,
  CanvasTexture,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from 'three';

/*
 * Procedural surface textures for the walkthrough rooms: original code, no downloaded images.
 * Each texture is drawn once into a canvas on first use and shared by every material that
 * needs it. Colour maps are near-neutral so a material's colour tints them per gallery.
 */

type Vec3 = [number, number, number];

/** Small deterministic PRNG, so every visit draws the same stone. */
function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable value noise: a lattice of random values, smoothly interpolated, wrapping at `period`. */
function valueNoise(seed: number, period: number) {
  const next = random(seed);
  const lattice = Float32Array.from({ length: period * period }, next);
  return (x: number, y: number) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const at = (ix: number, iy: number) =>
      lattice[(((iy % period) + period) % period) * period + (((ix % period) + period) % period)];
    const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
    const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
    return top + (bottom - top) * sy;
  };
}

/** Fractal noise in 0..1 that tiles across a texture of `size` pixels. Runs per pixel, so plain loops. */
function fractal(seed: number, size: number, baseCells: number, octaves: number) {
  const noises = Array.from({ length: octaves }, (_, octave) => valueNoise(seed + octave * 101, baseCells << octave));
  const scales = Array.from({ length: octaves }, (_, octave) => (baseCells << octave) / size);
  const weights = Array.from({ length: octaves }, (_, octave) => 0.5 ** octave);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return (x: number, y: number) => {
    let sum = 0;
    for (let octave = 0; octave < octaves; octave++) {
      sum += noises[octave](x * scales[octave], y * scales[octave]) * weights[octave];
    }
    return sum / total;
  };
}

interface Painted {
  color: Uint8ClampedArray<ArrayBuffer>;
  data: Uint8ClampedArray<ArrayBuffer>;
}

/**
 * Paints a colour map and a grey data map (roughness or bump) in one pass.
 * `paint` returns [r, g, b, data] in 0..255 for each pixel.
 */
function paint(size: number, pixel: (x: number, y: number) => [number, number, number, number]): Painted {
  const color = new Uint8ClampedArray(size * size * 4);
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b, d] = pixel(x, y);
      const index = (y * size + x) * 4;
      color[index] = r;
      color[index + 1] = g;
      color[index + 2] = b;
      color[index + 3] = 255;
      data[index] = d;
      data[index + 1] = d;
      data[index + 2] = d;
      data[index + 3] = 255;
    }
  }
  return { color, data };
}

function toTexture(pixels: Uint8ClampedArray<ArrayBuffer>, size: number, metresPerTile: number, colour: boolean): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  canvas.getContext('2d')?.putImageData(new ImageData(pixels, size, size), 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = colour ? SRGBColorSpace : NoColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / metresPerTile, 1 / metresPerTile);
  texture.anisotropy = 8;
  return texture;
}

export interface SurfaceMaps {
  map: Texture;
  /** Roughness for floor and brass, bump for plaster and stone. */
  detail: Texture;
}

/**
 * Honed limestone floor: two-by-two 1.2 m slabs per tile, each with its own tone, fine
 * speckle and faint veins, separated by a recessed grout joint that is rough and dark.
 */
function drawFloor(size: number): Painted {
  const slabs = 2;
  const slab = size / slabs;
  const grain = fractal(11, size, 8, 4);
  const veins = fractal(29, size, 3, 3);
  const tones = Array.from({ length: slabs * slabs }, random(5));
  const speckle = random(77);
  return paint(size, (x, y) => {
    const tone = tones[Math.floor(y / slab) * slabs + Math.floor(x / slab)];
    const edge = Math.min(x % slab, y % slab, slab - 1 - (x % slab), slab - 1 - (y % slab));
    const joint = edge < 2 ? 1 : edge < 4 ? 0.4 : 0;
    const vein = Math.abs(Math.sin((veins(x, y) * 7 + x / size * 1.5) * Math.PI));
    const crack = vein < 0.04 ? (0.04 - vein) * 2.5 : 0;
    const fleck = speckle() < 0.012 ? 0.1 : 0;
    const g = grain(x, y);
    const shade = 0.84 + tone * 0.12 + (g - 0.5) * 0.18 - crack - fleck - joint * 0.42;
    const warm = shade * 255;
    // Polished slabs; worn (rougher) where the grain is light, rough grout and cracks.
    const rough = 0.34 + (g - 0.5) * 0.3 + joint * 0.5 + crack * 0.6;
    return [warm, warm * 0.97, warm * 0.9, rough * 255];
  });
}

/** Lime plaster: soft mottling and fine trowel marks, near white so the wall colour shows through. */
function drawPlaster(size: number): Painted {
  const mottle = fractal(41, size, 4, 4);
  const fine = fractal(43, size, 32, 1);
  return paint(size, (x, y) => {
    const m = mottle(x, y);
    const f = fine(x, y);
    const shade = (0.86 + (m - 0.5) * 0.2 + (f - 0.5) * 0.06) * 255;
    return [shade, shade, shade * 0.98, (0.5 + (m - 0.5) * 0.6 + (f - 0.5) * 0.3) * 255];
  });
}

/** Travertine: horizontal bands with small pits, for pillars, frames and plinths. */
function drawTravertine(size: number): Painted {
  const bands = fractal(53, size, 2, 3);
  const pits = fractal(59, size, 64, 1);
  const grain = fractal(61, size, 32, 1);
  return paint(size, (x, y) => {
    const band = Math.sin((y / size) * Math.PI * 14 + bands(x, y) * 9) * 0.5 + 0.5;
    // Small, sparse pores rather than blotches: only the deepest lattice cells open up.
    const pore = Math.max(0, 0.2 - pits(x, y)) * 5;
    const shade = (0.86 + band * 0.07 + (grain(x, y) - 0.5) * 0.06 - pore * 0.1) * 255;
    return [shade, shade * 0.97, shade * 0.91, (0.62 - pore * 0.35 + band * 0.05) * 255];
  });
}

/** Brushed metal: long horizontal streaks of varying roughness. */
function drawBrushed(size: number): Painted {
  const streaks = fractal(67, size, 64, 2);
  return paint(size, (x, y) => {
    const streak = streaks(x / 24, y);
    return [255, 255, 255, (0.3 + (streak - 0.5) * 0.18) * 255];
  });
}

const cache = new Map<string, SurfaceMaps>();

function surface(key: string, draw: (size: number) => Painted, size: number, metresPerTile: number) {
  const cached = cache.get(key);
  if (cached) return cached;
  const painted = draw(size);
  const maps = {
    map: toTexture(painted.color, size, metresPerTile, true),
    detail: toTexture(painted.data, size, metresPerTile, false),
  };
  cache.set(key, maps);
  return maps;
}

/**
 * Painting runs on the main thread when the room first mounts, so sizes stay modest: about 5 mm
 * a pixel on the floor and 8 mm on walls and stone, which mipmapping and anisotropy keep crisp.
 * `lite` draws at half resolution for software renderers.
 */
export function roomSurfaces(lite: boolean) {
  const scale = lite ? 0.5 : 1;
  return {
    floor: surface(`floor-${lite}`, drawFloor, 512 * scale, 2.4),
    plaster: surface(`plaster-${lite}`, drawPlaster, 256 * scale, 2),
    travertine: surface(`travertine-${lite}`, drawTravertine, 256 * scale, 1.2),
    brushed: surface(`brushed-${lite}`, drawBrushed, 128, 0.6),
  };
}

/**
 * A soft dark ellipse, laid under objects to fake the ambient occlusion where they meet the floor.
 * Alpha only: drawn with a black material.
 */
let contactShadow: Texture | null = null;
export function contactShadowTexture() {
  if (contactShadow) return contactShadow;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    // An alpha map reads the green channel, so draw an opaque grey ramp: a transparent canvas
    // would lose its colour where alpha is low and come out as a hard-edged solid shape.
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgb(150,150,150)');
    gradient.addColorStop(0.5, 'rgb(80,80,80)');
    gradient.addColorStop(1, 'rgb(0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  contactShadow = new CanvasTexture(canvas);
  return contactShadow;
}

/** A vertical glow, bright at the bottom and fading upward: the light spilling through a doorway. */
let doorwayGlow: Texture | null = null;
export function doorwayGlowTexture() {
  if (doorwayGlow) return doorwayGlow;
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  if (context) {
    // Used as a colour map under additive blending, so brightness alone sets the glow.
    const gradient = context.createLinearGradient(0, 128, 0, 0);
    gradient.addColorStop(0, 'rgb(255,255,255)');
    gradient.addColorStop(0.45, 'rgb(140,140,140)');
    gradient.addColorStop(1, 'rgb(30,30,30)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 4, 128);
  }
  doorwayGlow = new CanvasTexture(canvas);
  doorwayGlow.colorSpace = SRGBColorSpace;
  return doorwayGlow;
}

/*
 * Box geometry with UVs in metres, so a tiling texture keeps its scale on any box size instead
 * of stretching like it would on a scaled unit box. Cached per size.
 */
const boxes = new Map<string, BoxGeometry>();
export function metricBox([width, height, depth]: Vec3) {
  const key = `${width}:${height}:${depth}`;
  const cached = boxes.get(key);
  if (cached) return cached;
  const geometry = new BoxGeometry(width, height, depth);
  const uv = geometry.getAttribute('uv');
  // Face order: +x, -x, +y, -y, +z, -z, four vertices each. Each face's UVs span its two edges.
  const spans: [number, number][] = [
    [depth, height],
    [depth, height],
    [width, depth],
    [width, depth],
    [width, height],
    [width, height],
  ];
  for (let face = 0; face < 6; face++) {
    const [u, v] = spans[face];
    for (let vertex = 0; vertex < 4; vertex++) {
      const index = face * 4 + vertex;
      uv.setXY(index, uv.getX(index) * u, uv.getY(index) * v);
    }
  }
  uv.needsUpdate = true;
  boxes.set(key, geometry);
  return geometry;
}
