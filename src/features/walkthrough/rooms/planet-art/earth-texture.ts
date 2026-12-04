import { CanvasTexture, SRGBColorSpace, type Texture } from 'three';

/*
 * A stylised Earth for the observatory globe, painted once into an equirectangular canvas.
 * Original code: the continents are coarse outlines typed by hand as [longitude, latitude]
 * pairs, enough to read as the Earth at museum distance. It is a model, not a map: no data
 * is read from it, and small islands are left out.
 */

type Outline = readonly (readonly [number, number])[];

const LAND: readonly Outline[] = [
  // North America
  [[-168, 65], [-160, 70], [-140, 70], [-125, 72], [-95, 72], [-80, 73], [-65, 62], [-60, 55], [-56, 51], [-66, 45], [-70, 42], [-76, 38], [-76, 35], [-81, 31], [-80, 26], [-82, 25], [-84, 30], [-90, 29], [-97, 27], [-97, 22], [-92, 18], [-87, 21], [-88, 16], [-83, 10], [-78, 8], [-80, 7], [-85, 11], [-92, 14], [-100, 17], [-106, 23], [-110, 23], [-112, 29], [-115, 31], [-117, 33], [-121, 35], [-124, 40], [-124, 46], [-125, 50], [-131, 55], [-140, 60], [-150, 60], [-158, 57], [-165, 60]],
  // Greenland
  [[-73, 78], [-60, 82], [-30, 83], [-20, 80], [-20, 72], [-30, 68], [-42, 60], [-50, 62], [-55, 68], [-60, 75]],
  // South America
  [[-80, 9], [-75, 11], [-62, 10], [-52, 5], [-50, 0], [-44, -2], [-35, -6], [-37, -12], [-39, -18], [-42, -23], [-48, -26], [-53, -34], [-58, -38], [-62, -40], [-65, -45], [-68, -50], [-70, -55], [-74, -52], [-74, -45], [-73, -37], [-71, -30], [-70, -18], [-76, -14], [-81, -6], [-80, -1], [-78, 2]],
  // Eurasia, with Arabia and India
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [5, 53], [8, 55], [10, 58], [5, 62], [12, 66], [18, 70], [28, 71], [40, 67], [44, 68], [60, 69], [70, 73], [80, 73], [100, 77], [115, 74], [130, 71], [140, 72], [160, 70], [170, 69], [180, 66], [180, 64], [170, 60], [163, 58], [160, 53], [156, 51], [156, 57], [150, 59], [142, 59], [136, 54], [140, 48], [135, 43], [130, 42], [127, 38], [126, 35], [122, 37], [122, 40], [119, 39], [122, 31], [120, 26], [111, 21], [108, 21], [106, 17], [109, 12], [105, 9], [100, 13], [100, 8], [103, 1], [98, 8], [98, 15], [94, 17], [92, 22], [87, 22], [80, 15], [78, 8], [73, 17], [72, 22], [67, 25], [58, 25], [57, 26], [50, 30], [48, 30], [52, 24], [56, 24], [56, 26], [59, 22], [57, 18], [52, 16], [45, 13], [43, 13], [39, 21], [35, 28], [33, 31], [35, 36], [30, 36], [27, 37], [26, 40], [23, 40], [20, 40], [19, 42], [13, 45], [12, 44], [16, 40], [16, 38], [12, 38], [11, 42], [8, 44], [3, 43], [3, 42], [0, 39], [-2, 37], [-6, 36]],
  // Africa
  [[-17, 21], [-16, 28], [-10, 30], [-6, 35], [10, 37], [11, 33], [20, 31], [25, 32], [32, 31], [34, 28], [37, 22], [39, 16], [43, 12], [51, 12], [51, 10], [48, 5], [41, -2], [39, -7], [40, -11], [40, -16], [35, -24], [33, -26], [32, -29], [27, -34], [20, -35], [18, -32], [15, -27], [12, -18], [14, -11], [12, -5], [9, -1], [9, 4], [5, 6], [-2, 5], [-8, 4], [-13, 8], [-17, 14]],
  // Madagascar
  [[44, -12], [50, -15], [48, -25], [44, -25], [43, -18]],
  // Australia
  [[114, -22], [114, -34], [118, -35], [123, -34], [130, -32], [135, -35], [138, -35], [140, -38], [146, -39], [150, -37], [153, -31], [153, -25], [146, -19], [142, -11], [136, -12], [136, -15], [130, -12], [126, -14], [122, -18]],
  // New Zealand
  [[172, -34], [178, -38], [174, -41], [171, -46], [167, -46], [172, -41]],
  // Great Britain and Ireland
  [[-5, 50], [1, 51], [2, 53], [-1, 55], [-2, 58], [-5, 59], [-6, 56], [-4, 53], [-5, 52]],
  [[-10, 52], [-6, 52], [-6, 55], [-8, 55], [-10, 54]],
  // Iceland
  [[-24, 65], [-14, 66], [-13, 64], [-22, 63]],
  // Japan
  [[130, 31], [132, 34], [135, 34], [140, 35], [141, 38], [142, 41], [140, 41], [139, 38], [136, 36], [132, 35]],
  [[140, 42], [145, 43], [143, 45], [141, 45]],
  // Maritime South-East Asia and New Guinea
  [[95, 5], [98, 4], [106, -6], [104, -6], [100, -2]],
  [[109, 2], [117, 7], [119, 1], [116, -4], [110, -3]],
  [[105, -6], [114, -7], [114, -8], [106, -7]],
  [[131, -1], [141, -3], [150, -10], [141, -9], [138, -8]],
  [[120, 18], [122, 18], [126, 7], [122, 7], [120, 14]],
  // Sri Lanka, Cuba
  [[80, 10], [82, 7], [80, 6]],
  [[-85, 22], [-74, 20], [-77, 20]],
];

/** Inland seas cut back out of the land. */
const WATER: readonly Outline[] = [
  // Hudson Bay
  [[-95, 60], [-90, 57], [-82, 55], [-78, 58], [-80, 63], [-88, 64], [-94, 62]],
  // Black Sea, Caspian Sea
  [[28, 42], [28, 46], [34, 46], [41, 42], [36, 41]],
  [[47, 45], [53, 47], [54, 42], [54, 37], [50, 37], [49, 40]],
];

/** Dry interiors, washed over the land in sand: [longitude, latitude, radius in degrees]. */
const DESERTS: readonly (readonly [number, number, number])[] = [
  [12, 23, 17], [30, 22, 10], [46, 23, 10], [133, -25, 12], [102, 42, 12], [62, 40, 8], [-112, 33, 6], [-69, -24, 5], [20, -24, 7],
];

/** Small deterministic PRNG, so every visit paints the same planet. */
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

let cache: { lite: boolean; texture: Texture } | null = null;

/** The globe's colour map. `lite` paints at half size for software renderers. */
export function earthTexture(lite: boolean): Texture {
  if (cache && cache.lite === lite) return cache.texture;
  const width = lite ? 1024 : 2048;
  const height = width / 2;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is unavailable.');
  const px = (lon: number) => ((lon + 180) / 360) * width;
  const py = (lat: number) => ((90 - lat) / 180) * height;
  const trace = (outline: Outline) => {
    ctx.beginPath();
    outline.forEach(([lon, lat], i) => (i === 0 ? ctx.moveTo(px(lon), py(lat)) : ctx.lineTo(px(lon), py(lat))));
    ctx.closePath();
  };

  // Ocean: deep at the poles, lighter and greener over the tropics.
  const ocean = ctx.createLinearGradient(0, 0, 0, height);
  ocean.addColorStop(0, '#0b2238');
  ocean.addColorStop(0.5, '#14506a');
  ocean.addColorStop(1, '#0b2238');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, width, height);

  // Shallow shelves: a soft halo around every coast.
  ctx.save();
  ctx.filter = `blur(${width / 260}px)`;
  ctx.strokeStyle = '#2c7f8a';
  ctx.lineWidth = width / 160;
  LAND.forEach((outline) => {
    trace(outline);
    ctx.stroke();
  });
  ctx.restore();

  // Land: forest green, browner toward the subtropics, with the deserts washed in sand.
  ctx.save();
  ctx.beginPath();
  LAND.forEach((outline) => outline.forEach(([lon, lat], i) => (i === 0 ? ctx.moveTo(px(lon), py(lat)) : ctx.lineTo(px(lon), py(lat)))));
  ctx.clip('nonzero');
  const land = ctx.createLinearGradient(0, 0, 0, height);
  land.addColorStop(0, '#5b6b55');
  land.addColorStop(0.2, '#3f6b3e');
  land.addColorStop(0.35, '#6d7a45');
  land.addColorStop(0.5, '#2f6a36');
  land.addColorStop(0.65, '#6d7a45');
  land.addColorStop(0.85, '#4d6b45');
  ctx.fillStyle = land;
  ctx.fillRect(0, 0, width, height);
  for (const [lon, lat, radius] of DESERTS) {
    const r = (radius / 360) * width;
    const sand = ctx.createRadialGradient(px(lon), py(lat), 0, px(lon), py(lat), r);
    sand.addColorStop(0, 'rgb(196 167 112 / 0.95)');
    sand.addColorStop(0.65, 'rgb(180 153 102 / 0.6)');
    sand.addColorStop(1, 'rgb(180 153 102 / 0)');
    ctx.fillStyle = sand;
    ctx.fillRect(px(lon) - r, py(lat) - r, r * 2, r * 2);
  }
  // Mottling, so the land does not read as flat paint.
  const next = random(2046);
  for (let i = 0; i < (lite ? 1800 : 5200); i++) {
    const x = next() * width;
    const y = next() * height;
    ctx.fillStyle = next() > 0.5 ? 'rgb(20 40 20 / 0.18)' : 'rgb(210 200 150 / 0.1)';
    ctx.fillRect(x, y, 1 + next() * (width / 400), 1 + next() * (width / 400));
  }
  ctx.restore();

  ctx.fillStyle = '#14506a';
  WATER.forEach((outline) => {
    trace(outline);
    ctx.fill();
  });

  // Ice: Greenland's sheet, the Arctic pack and Antarctica.
  ctx.fillStyle = 'rgb(232 240 242 / 0.92)';
  trace(LAND[1]);
  ctx.fill();
  const arctic = ctx.createLinearGradient(0, 0, 0, py(74));
  arctic.addColorStop(0, 'rgb(236 242 244 / 0.95)');
  arctic.addColorStop(1, 'rgb(236 242 244 / 0)');
  ctx.fillStyle = arctic;
  ctx.fillRect(0, 0, width, py(74));
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let lon = -180; lon <= 180; lon += 10) ctx.lineTo(px(lon), py(-69 + Math.sin(lon * 0.09) * 2.5 + Math.cos(lon * 0.031) * 2));
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = lite ? 1 : 4;
  cache = { lite, texture };
  return texture;
}
