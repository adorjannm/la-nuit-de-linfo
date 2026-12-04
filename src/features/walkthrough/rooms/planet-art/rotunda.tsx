import { useMemo } from 'react';
import { CanvasTexture, Color, DoubleSide, SRGBColorSpace, type Texture } from 'three';
import { PLANET_REFLECTION } from '@/content/exhibits/planet';
import { glow, standard, useRoom } from '../../kit';
import { labelTexture } from './labels';
import { CENTRE, ROTUNDA_RADIUS, STATION_RING, finAngles } from './layout';

/*
 * The planetarium around the Earth: a ring of graphite fins with bronze caps, a stone floor disc
 * inlaid with bronze rings, a cornice, a painted panorama of landscapes over the back arc, the
 * gallery's reflection lettered on a frieze, and a starry oculus above the globe. All of it is
 * original code; the panorama and the stars are painted by canvas, no image files.
 * Floor inlays ignore pointer rays, so clicking them still walks the visitor there.
 */

const FIN_HEIGHT = 5.2;
const finStone = standard('#1b2120', 0.62, 0.15);
const bronze = standard('#a4783f', 0.32, 0.85);
const floorStone = standard('#20272a', 0.45, 0.1);
const inlay = standard('#b38a4e', 0.3, 0.85);
const emeraldLine = glow('#2fbf8f');
const blueLine = glow('#4f9fd6');

const noRaycast = () => null;

function polar(degrees: number, radius: number): [number, number] {
  const angle = (degrees * Math.PI) / 180;
  return [CENTRE[0] + Math.sin(angle) * radius, CENTRE[1] - Math.cos(angle) * radius];
}

/* ------------------------------------------------------------ painted textures */

let panoramaCache: { lite: boolean; texture: Texture } | null = null;

/**
 * A continuous landscape at dusk, read left to right across the back arc: ice and sea, forested
 * hills, farmland, desert, then a coast. Layered ridges are sums of sines, so it is the same on
 * every visit. Original, illustrative; no place is depicted.
 */
function panoramaTexture(lite: boolean): Texture {
  if (panoramaCache && panoramaCache.lite === lite) return panoramaCache.texture;
  const width = lite ? 2048 : 4096;
  const height = width / 8;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is unavailable.');

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#07131c');
  sky.addColorStop(0.45, '#123447');
  sky.addColorStop(0.72, '#2c6b6a');
  sky.addColorStop(0.82, '#c89a5e');
  sky.addColorStop(1, '#1a2622');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // A few early stars high in the sky.
  for (let i = 0; i < 220; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 12543.137) % 1;
    ctx.fillStyle = `rgb(230 240 255 / ${0.25 + Math.abs(y) * 0.5})`;
    ctx.fillRect(Math.abs(x) * width, Math.abs(y) * height * 0.35, 2, 2);
  }

  const ridge = (base: number, amplitude: number, frequencies: readonly number[], colour: string | CanvasGradient) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 8) {
      const u = x / width;
      const offset = frequencies.reduce((sum, f, k) => sum + Math.sin(u * f * Math.PI * 2 + k * 1.7) / (k + 1), 0);
      ctx.lineTo(x, base - amplitude * offset);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  };

  // Distant mountains, snow-capped on the left, then nearer hills.
  ridge(height * 0.7, height * 0.12, [3, 7, 17], '#2a4553');
  const snow = ctx.createLinearGradient(0, 0, width * 0.3, 0);
  snow.addColorStop(0, 'rgb(225 236 240 / 0.85)');
  snow.addColorStop(1, 'rgb(225 236 240 / 0)');
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = snow;
  ctx.fillRect(0, height * 0.45, width * 0.3, height * 0.14);
  ctx.globalCompositeOperation = 'source-over';
  ridge(height * 0.8, height * 0.07, [5, 11, 23], '#1d3a33');

  // Land bands along the foreground: sea and ice, forest, fields, desert, coast.
  const ground = ctx.createLinearGradient(0, 0, width, 0);
  ground.addColorStop(0, '#d8e4e6');
  ground.addColorStop(0.1, '#2b5f73');
  ground.addColorStop(0.22, '#1f4a30');
  ground.addColorStop(0.42, '#2f5e2f');
  ground.addColorStop(0.55, '#7d7a3e');
  ground.addColorStop(0.7, '#b48a52');
  ground.addColorStop(0.85, '#c7a46a');
  ground.addColorStop(0.92, '#2b6f7c');
  ground.addColorStop(1, '#174a5c');
  ridge(height * 0.88, height * 0.03, [9, 21], ground);

  // Trees on the forest band, rows in the fields.
  ctx.fillStyle = 'rgb(12 34 20 / 0.8)';
  for (let x = width * 0.18; x < width * 0.45; x += width / 420) {
    const h = height * (0.025 + 0.02 * Math.abs(Math.sin(x * 0.37)));
    ctx.beginPath();
    ctx.moveTo(x, height * 0.88);
    ctx.lineTo(x + h * 0.35, height * 0.88 - h);
    ctx.lineTo(x + h * 0.7, height * 0.88);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgb(220 200 120 / 0.25)';
  ctx.lineWidth = 1;
  for (let k = 0; k < 6; k++) {
    ctx.beginPath();
    ctx.moveTo(width * 0.47, height * (0.9 + k * 0.016));
    ctx.lineTo(width * 0.62, height * (0.9 + k * 0.016));
    ctx.stroke();
  }

  // A dark sill at the foot, so the band sits on the cornice.
  const sill = ctx.createLinearGradient(0, height * 0.9, 0, height);
  sill.addColorStop(0, 'rgb(8 14 14 / 0)');
  sill.addColorStop(1, 'rgb(8 14 14 / 0.9)');
  ctx.fillStyle = sill;
  ctx.fillRect(0, height * 0.9, width, height * 0.1);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = lite ? 1 : 4;
  panoramaCache = { lite, texture };
  return texture;
}

let starsCache: Texture | null = null;

/** A round patch of night sky for the oculus. */
function starsTexture(): Texture {
  if (starsCache) return starsCache;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is unavailable.');
  const sky = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  sky.addColorStop(0, '#16324a');
  sky.addColorStop(1, '#050b12');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const x = Math.abs((Math.sin(i * 91.7) * 47453.5453) % 1) * size;
    const y = Math.abs((Math.sin(i * 23.1) * 91543.137) % 1) * size;
    const r = i % 17 === 0 ? 1.8 : 0.9;
    ctx.fillStyle = `rgb(235 242 255 / ${0.35 + (i % 5) * 0.13})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  starsCache = new CanvasTexture(canvas);
  starsCache.colorSpace = SRGBColorSpace;
  return starsCache;
}

/* ------------------------------------------------------------ pieces */

/** Splits the reflection into two balanced lines at the sentence break. */
function reflectionLines() {
  const [first, ...rest] = PLANET_REFLECTION.split('. ');
  return [
    { text: `${first}.`, size: 0.3, colour: '#e9d9b6' },
    { text: rest.join('. '), size: 0.3, colour: '#e9d9b6' },
  ];
}

const PANORAMA_ARC = 200;
const FRIEZE_ARC = 64;

export function Rotunda() {
  const { quality, size } = useRoom();
  const lite = quality === 'lite';
  const fins = useMemo(() => finAngles(), []);
  const [cx, cz] = CENTRE;
  const segments = lite ? 64 : 128;

  const panorama = useMemo(() => {
    const map = panoramaTexture(lite);
    return standard('#ffffff', 0.9, 0, { map, emissiveMap: map, emissive: new Color('#ffffff'), emissiveIntensity: 0.55, side: DoubleSide });
  }, [lite]);
  const frieze = useMemo(() => {
    const map = labelTexture(reflectionLines(), { aspect: 16, background: '#141a19' });
    return standard('#ffffff', 0.6, 0.1, { map, emissiveMap: map, emissive: new Color('#ffffff'), emissiveIntensity: 0.4, side: DoubleSide });
  }, []);
  const oculus = useMemo(() => standard('#ffffff', 1, 0, { map: starsTexture(), emissiveMap: starsTexture(), emissive: new Color('#ffffff'), emissiveIntensity: 0.8 }), []);

  const ceiling = size.height;
  const panoramaBottom = 5.5;
  const panoramaTop = Math.min(ceiling - 0.6, 7.9);
  const panoramaRadius = ROTUNDA_RADIUS + 0.3;
  const friezeHeight = 0.62;

  return (
    <group>
      {/* Floor: a dark stone disc with bronze rings at the pedestal and the station ring, and lit seams. */}
      <group position={[cx, 0, cz]}>
        <mesh position={[0, 0.004, 0]} rotation-x={-Math.PI / 2} material={floorStone} raycast={noRaycast} receiveShadow>
          <circleGeometry args={[ROTUNDA_RADIUS - 0.1, segments]} />
        </mesh>
        {[2.4, STATION_RING - 1.25, STATION_RING + 1.25, ROTUNDA_RADIUS - 0.35].map((radius) => (
          <mesh key={radius} position={[0, 0.008, 0]} rotation-x={-Math.PI / 2} material={inlay} raycast={noRaycast}>
            <ringGeometry args={[radius - 0.035, radius + 0.035, segments]} />
          </mesh>
        ))}
        <mesh position={[0, 0.009, 0]} rotation-x={-Math.PI / 2} material={emeraldLine} raycast={noRaycast}>
          <ringGeometry args={[2.62, 2.66, segments]} />
        </mesh>
        <mesh position={[0, 0.009, 0]} rotation-x={-Math.PI / 2} material={blueLine} raycast={noRaycast}>
          <ringGeometry args={[ROTUNDA_RADIUS - 0.55, ROTUNDA_RADIUS - 0.52, segments]} />
        </mesh>
        {/* Meridian lines from the pedestal ring to the station ring. */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((degrees) => (
          <mesh key={degrees} position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, (degrees * Math.PI) / 180]} material={inlay} raycast={noRaycast}>
            <planeGeometry args={[0.03, (STATION_RING - 1.25) * 2]} />
          </mesh>
        ))}
      </group>

      {/* The colonnade of graphite fins, each with a bronze cap and an emerald foot light. */}
      {fins.map((degrees) => {
        const [x, z] = polar(degrees, ROTUNDA_RADIUS);
        const turn = (-degrees * Math.PI) / 180;
        return (
          <group key={degrees} position={[x, 0, z]} rotation-y={turn}>
            <mesh position={[0, FIN_HEIGHT / 2, 0]} material={finStone} castShadow={!lite} receiveShadow>
              <boxGeometry args={[0.16, FIN_HEIGHT, 0.9]} />
            </mesh>
            <mesh position={[0, FIN_HEIGHT + 0.04, 0]} material={bronze}>
              <boxGeometry args={[0.2, 0.08, 0.94]} />
            </mesh>
            <mesh position={[0, 0.05, 0.47]} material={emeraldLine}>
              <boxGeometry args={[0.1, 0.04, 0.02]} />
            </mesh>
          </group>
        );
      })}

      {/* The cornice: a bronze ring above the fins, carrying the frieze and the panorama. */}
      <mesh position={[cx, FIN_HEIGHT + 0.12, cz]} rotation-x={-Math.PI / 2} material={bronze}>
        <ringGeometry args={[ROTUNDA_RADIUS - 0.5, ROTUNDA_RADIUS + 0.5, segments]} />
      </mesh>
      <mesh position={[cx, FIN_HEIGHT + 0.12, cz]} rotation-x={Math.PI / 2} material={finStone}>
        <ringGeometry args={[ROTUNDA_RADIUS - 0.5, ROTUNDA_RADIUS + 0.5, segments]} />
      </mesh>

      {/* Mirrored in x so the painting and the lettering read correctly from inside. */}
      <mesh
        position={[cx, FIN_HEIGHT + 0.2 + friezeHeight / 2, cz]}
        scale={[-1, 1, 1]}
        material={frieze}
      >
        <cylinderGeometry
          args={[ROTUNDA_RADIUS - 0.05, ROTUNDA_RADIUS - 0.05, friezeHeight, 64, 1, true, Math.PI - (FRIEZE_ARC * Math.PI) / 360, (FRIEZE_ARC * Math.PI) / 180]}
        />
      </mesh>
      <mesh
        position={[cx, (panoramaBottom + panoramaTop) / 2, cz]}
        scale={[-1, 1, 1]}
        material={panorama}
      >
        <cylinderGeometry
          args={[
            panoramaRadius,
            panoramaRadius,
            panoramaTop - panoramaBottom,
            segments,
            1,
            true,
            Math.PI - (PANORAMA_ARC * Math.PI) / 360,
            (PANORAMA_ARC * Math.PI) / 180,
          ]}
        />
      </mesh>

      {/* The oculus above the Earth: a bronze ring around a disc of night sky. */}
      <group position={[cx, ceiling - 0.02, cz]}>
        <mesh rotation-x={Math.PI / 2} material={oculus}>
          <circleGeometry args={[3.1, segments]} />
        </mesh>
        <mesh position={[0, -0.02, 0]} rotation-x={Math.PI / 2} material={bronze}>
          <ringGeometry args={[3.1, 3.45, segments]} />
        </mesh>
      </group>
    </group>
  );
}
