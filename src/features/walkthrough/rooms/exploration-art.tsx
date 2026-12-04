import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  Curve,
  DoubleSide,
  Float32BufferAttribute,
  MeshBasicMaterial,
  Object3D,
  PointsMaterial,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  type Group,
  type InstancedMesh,
  type Material,
  type Mesh,
} from 'three';
import { Block, ContactShadow, standard, useRoom, useRoomFrame, type Vec3 } from '../kit';
import type { RoomSize } from './types';

/*
 * The art of the Exploration room, "The Final Frontier": original procedural geometry and
 * canvas textures only, so the room ships no third-party media. Each piece is a stylised,
 * recognisable scale model, not a measured replica. Decoration that should never catch a click
 * (stars, cables, projections, floor inlays) opts out of raycasting with `noRaycast`.
 */

/** Opt a decorative mesh out of raycasting, so it never blocks a floor click or an exhibit. */
const noRaycast = () => null;

/** Deterministic PRNG, so every visit draws the same stars and bubbles. */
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

function additive(color: string, opacity: number) {
  return new MeshBasicMaterial({
    color: new Color(color),
    transparent: true,
    opacity,
    blending: AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: DoubleSide,
  });
}

// Shared materials: graphite and stone architecture, brushed titanium and bronze.
const m = {
  graphite: standard('#25262d', 0.84, 0.06),
  graphiteSeam: standard('#121318', 0.9),
  titanium: standard('#a3a8b0', 0.34, 0.85),
  bronze: standard('#a06c3a', 0.38, 0.85),
  earth: standard('#1d5594', 0.55, 0.05, { emissive: new Color('#0a2a52'), emissiveIntensity: 0.6 }),
  graticule: new MeshBasicMaterial({ color: '#8fc0ff', wireframe: true, transparent: true, opacity: 0.16, toneMapped: false }),
  atmosphere: new MeshBasicMaterial({ color: '#4f8cff', transparent: true, opacity: 0.16, side: BackSide, depthWrite: false, toneMapped: false }),
  moon: standard('#bdb8ae', 0.96, 0, { flatShading: true }),
  falconWhite: standard('#e8e8e2', 0.5, 0.05),
  falconBlack: standard('#17181b', 0.62, 0.2),
  concrete: standard('#3d3e44', 0.95),
  padMark: standard('#e9e2cf', 0.7, 0, { emissive: new Color('#5c5440'), emissiveIntensity: 0.4 }),
  foil: standard('#c9a24a', 0.32, 0.9),
  radarPanel: standard('#d6d3cb', 0.5, 0.25),
  solar: standard('#1d2c5e', 0.28, 0.5, { emissive: new Color('#0c1638'), emissiveIntensity: 0.5 }),
  capsule: standard('#d9d9d4', 0.45, 0.1),
  heatShield: standard('#5b4631', 0.8, 0.1),
  challengerGreen: standard('#8cc83c', 0.42, 0.05),
  steel: standard('#3c4047', 0.35, 0.75),
  abyss: standard('#06314f', 0.18, 0.2, { emissive: new Color('#03223b'), emissiveIntensity: 0.8 }),
  inlay: standard('#0c1a33', 0.24, 0.35, { emissive: new Color('#060d1e'), emissiveIntensity: 0.6 }),
  hologram: additive('#7fd4ff', 0),
  plume: additive('#ffb36b', 0),
  beam: additive('#9fd0ff', 0.08),
  orbit: new MeshBasicMaterial({ color: '#b9d6ff', transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false }),
  satellite: new PointsMaterial({ color: '#f4f1ff', size: 0.07, sizeAttenuation: true, transparent: true, depthWrite: false, toneMapped: false }),
  trajectory: additive('#cbb6ff', 0.75),
  traveller: new MeshBasicMaterial({ color: '#fff4d6', toneMapped: false }),
  led: new MeshBasicMaterial({ color: '#fff7e0', toneMapped: false }),
  sweep: additive('#e6f4ff', 0.55),
  bubble: new MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }),
  caustic: additive('#4fc3ff', 0.22),
};

/* -------------------------------------------------------------------------------------------- */
/* Architecture: graphite cladding, titanium ribs of a vault, an ocean-to-space panorama, stars. */
/* -------------------------------------------------------------------------------------------- */

/** A doorway gap in the cladding: the opening's centre along its wall, and how far to keep clear. */
export interface CladdingGap {
  wall: 'left' | 'right' | 'back' | 'front';
  along: number;
}

/** Graphite panels lining the walls up to the vault, leaving every doorway and its frame clear. */
function Cladding({ size, gaps }: { size: RoomSize; gaps: CladdingGap[] }) {
  const { width, depth, height } = size;
  const clear = 1.15; // half the doorway plus its frame
  const lintel = 3.05; // above the doorway's 2.9 m opening
  const t = 0.05;
  const panels: { position: Vec3; size: Vec3 }[] = [];
  const walls = [
    { wall: 'left', length: depth, at: (along: number, y: number, h: number, l: number) => ({ position: [-width / 2 + t, y, along] as Vec3, size: [t, h, l] as Vec3 }) },
    { wall: 'right', length: depth, at: (along: number, y: number, h: number, l: number) => ({ position: [width / 2 - t, y, along] as Vec3, size: [t, h, l] as Vec3 }) },
    { wall: 'back', length: width, at: (along: number, y: number, h: number, l: number) => ({ position: [along, y, -depth / 2 + t] as Vec3, size: [l, h, t] as Vec3 }) },
    { wall: 'front', length: width, at: (along: number, y: number, h: number, l: number) => ({ position: [along, y, depth / 2 - t] as Vec3, size: [l, h, t] as Vec3 }) },
  ] as const;
  for (const { wall, length, at } of walls) {
    const holes = gaps.filter((gap) => gap.wall === wall).map((gap) => gap.along).sort((a, b) => a - b);
    let start = -length / 2;
    for (const hole of holes) {
      const end = hole - clear;
      if (end > start) panels.push(at((start + end) / 2, height / 2, height, end - start));
      // Above the doorway.
      panels.push(at(hole, (lintel + height) / 2, height - lintel, clear * 2));
      start = hole + clear;
    }
    if (length / 2 > start) panels.push(at((start + length / 2) / 2, height / 2, height, length / 2 - start));
  }
  return (
    <group raycast={noRaycast}>
      {panels.map((panel, index) => (
        <Block key={index} position={panel.position} size={panel.size} material={m.graphite} />
      ))}
      {/* A bronze dado line: the shoreline between the ocean floor below and the sky above. */}
      {panels
        .filter((panel) => panel.position[1] === height / 2)
        .map((panel, index) => (
          <Block
            key={`dado-${index}`}
            position={[panel.position[0], 1.05, panel.position[2]]}
            size={[panel.size[0] + 0.03, 0.05, panel.size[2] + 0.03]}
            material={m.bronze}
          />
        ))}
    </group>
  );
}

/** A half-ellipse across the room, in the x–y plane: the centreline of one vault rib. */
class ArchCurve extends Curve<Vector3> {
  constructor(private readonly halfSpan: number, private readonly rise: number, private readonly spring: number) {
    super();
  }

  override getPoint(t: number, target = new Vector3()) {
    const angle = Math.PI * (1 - t);
    return target.set(Math.cos(angle) * this.halfSpan, this.spring + Math.sin(angle) * this.rise, 0);
  }
}

/** Titanium ribs springing from pilasters: the tall vault of the observatory. */
function Vault({ size, ribs }: { size: RoomSize; ribs: number[] }) {
  const { width, height } = size;
  const rise = 2.1;
  const spring = height - rise - 0.12;
  const geometry = useMemo(() => new TubeGeometry(new ArchCurve(width / 2 - 0.12, rise, spring), 64, 0.07, 8, false), [width, rise, spring]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group raycast={noRaycast}>
      {ribs.map((z) => (
        <group key={z} position-z={z}>
          <mesh geometry={geometry} material={m.titanium} raycast={noRaycast} />
          {([-1, 1] as const).map((side) => (
            <Block key={side} position={[side * (width / 2 - 0.17), spring / 2, 0]} size={[0.24, spring, 0.36]} material={m.titanium} />
          ))}
        </group>
      ))}
      {/* A spine along the crown of the vault. */}
      <Block position={[0, height - 0.1, 0]} size={[0.12, 0.08, size.depth - 0.4]} material={m.bronze} />
    </group>
  );
}

/**
 * The panorama above the cladding: abyssal blue at the bottom, a thin bright horizon, then
 * cosmic violet and stars at the top. Drawn into a canvas: an illustration, not imagery.
 */
function panoramaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (context) {
    const sky = context.createLinearGradient(0, 512, 0, 0);
    sky.addColorStop(0, '#031827');
    sky.addColorStop(0.28, '#0a3557');
    sky.addColorStop(0.42, '#2d6f9f');
    sky.addColorStop(0.47, '#9cc6e6');
    sky.addColorStop(0.52, '#2a2260');
    sky.addColorStop(0.78, '#130c2e');
    sky.addColorStop(1, '#05040c');
    context.fillStyle = sky;
    context.fillRect(0, 0, 1024, 512);
    const next = random(46);
    // Stars above the horizon.
    for (let i = 0; i < 700; i++) {
      const y = next() * 240;
      context.globalAlpha = 0.35 + next() * 0.65;
      context.fillStyle = next() > 0.85 ? '#cdbaff' : '#ffffff';
      const r = next() > 0.97 ? 1.6 : 0.8;
      context.beginPath();
      context.arc(next() * 1024, y, r, 0, Math.PI * 2);
      context.fill();
    }
    // Bioluminescent specks in the deep below it.
    for (let i = 0; i < 160; i++) {
      context.globalAlpha = 0.25 + next() * 0.5;
      context.fillStyle = next() > 0.5 ? '#4fe0d0' : '#5aa8ff';
      context.beginPath();
      context.arc(next() * 1024, 330 + next() * 180, 0.6 + next() * 1.2, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function Panorama({ size }: { size: RoomSize }) {
  const { width, depth, height } = size;
  const bottom = 3.25;
  const top = height - 2.25;
  const material = useMemo(() => new MeshBasicMaterial({ map: panoramaTexture(), toneMapped: false }), []);
  useEffect(() => () => {
    material.map?.dispose();
    material.dispose();
  }, [material]);
  const h = top - bottom;
  const y = (bottom + top) / 2;
  return (
    <group raycast={noRaycast}>
      <mesh position={[0, y, -depth / 2 + 0.11]} material={material} raycast={noRaycast}>
        <planeGeometry args={[width - 0.6, h]} />
      </mesh>
      <mesh position={[-width / 2 + 0.11, y, 0]} rotation-y={Math.PI / 2} material={material} raycast={noRaycast}>
        <planeGeometry args={[depth - 0.6, h]} />
      </mesh>
      <mesh position={[width / 2 - 0.11, y, 0]} rotation-y={-Math.PI / 2} material={material} raycast={noRaycast}>
        <planeGeometry args={[depth - 0.6, h]} />
      </mesh>
    </group>
  );
}

/** Stars hanging in the dark under the vault. */
function Starfield({ size, count = 520 }: { size: RoomSize; count?: number }) {
  const geometry = useMemo(() => {
    const next = random(2026);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (next() - 0.5) * (size.width - 1);
      positions[i * 3 + 1] = size.height - 2.3 + next() * 2.1;
      positions[i * 3 + 2] = (next() - 0.5) * (size.depth - 1);
    }
    const buffer = new BufferGeometry();
    buffer.setAttribute('position', new Float32BufferAttribute(positions, 3));
    return buffer;
  }, [size, count]);
  const material = useMemo(
    () => new PointsMaterial({ color: '#e4e8ff', size: 0.045, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }),
    [],
  );
  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);
  return <points geometry={geometry} material={material} raycast={noRaycast} />;
}

/** Midnight-blue and cosmic-violet accents. Skipped on software renderers. */
function MoodLights({ size }: { size: RoomSize }) {
  const { quality } = useRoom();
  if (quality === 'lite') return null;
  return (
    <>
      <pointLight position={[0, size.height - 1.2, -2]} color="#6b7cff" intensity={8} distance={12} decay={2} />
      <pointLight position={[3.2, size.height - 1.6, -6.6]} color="#9a6bff" intensity={7} distance={8} decay={2} />
      <pointLight position={[-5.2, 0.7, 3]} color="#2a8cff" intensity={5} distance={6} decay={2} />
    </>
  );
}

export function Architecture({ size, gaps, ribs }: { size: RoomSize; gaps: CladdingGap[]; ribs: number[] }) {
  return (
    <>
      <Cladding size={size} gaps={gaps} />
      <Vault size={size} ribs={ribs} />
      <Panorama size={size} />
      <Starfield size={size} />
      <MoodLights size={size} />
    </>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* E1: a suspended Earth ringed by animated satellite orbits.                                    */
/* -------------------------------------------------------------------------------------------- */

interface Shell {
  radius: number;
  /** Orbital inclination, in radians. */
  inclination: number;
  planes: number;
  perPlane: number;
  /** Radians per second; the room's orbits are slowed right down, not to scale. */
  speed: number;
}

const SHELLS: Shell[] = [
  { radius: 1.78, inclination: 0.93, planes: 8, perPlane: 14, speed: 0.22 },
  { radius: 1.98, inclination: 1.22, planes: 6, perPlane: 12, speed: 0.18 },
  { radius: 2.22, inclination: 1.7, planes: 4, perPlane: 10, speed: 0.14 },
];

function orbitPlaneGeometry(radius: number, count: number, phase: number) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = phase + (i / count) * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  return geometry;
}

export function Constellation({ position, radius = 1.4, ceiling }: { position: Vec3; radius?: number; ceiling: number }) {
  const earth = useRef<Mesh>(null);
  const spinners = useRef<(Group | null)[]>([]);
  const planes = useMemo(
    () =>
      SHELLS.flatMap((shell, s) =>
        Array.from({ length: shell.planes }, (_, p) => ({
          key: `${s}-${p}`,
          shell,
          node: (p / shell.planes) * Math.PI * 2,
          geometry: orbitPlaneGeometry(shell.radius, shell.perPlane, (p * 0.7 + s) % (Math.PI * 2)),
        })),
      ),
    [],
  );
  useEffect(() => () => planes.forEach((plane) => plane.geometry.dispose()), [planes]);

  useRoomFrame((_, delta) => {
    if (earth.current) earth.current.rotation.y += delta * 0.05;
    planes.forEach((plane, index) => {
      const spinner = spinners.current[index];
      if (spinner) spinner.rotation.y += delta * plane.shell.speed;
    });
  });

  return (
    <group position={position}>
      {/* Suspension cable to the vault. */}
      <mesh position={[0, (ceiling - position[1] + radius) / 2, 0]} material={m.titanium} raycast={noRaycast}>
        <cylinderGeometry args={[0.012, 0.012, ceiling - position[1] - radius, 6]} />
      </mesh>
      <mesh ref={earth} material={m.earth} castShadow>
        <sphereGeometry args={[radius, 64, 32]} />
      </mesh>
      <mesh material={m.graticule} raycast={noRaycast}>
        <sphereGeometry args={[radius * 1.006, 36, 18]} />
      </mesh>
      <mesh material={m.atmosphere} raycast={noRaycast}>
        <sphereGeometry args={[radius * 1.09, 48, 24]} />
      </mesh>
      {planes.map((plane, index) => (
        // Turn the orbit's node around the pole, then tilt it to its inclination.
        <group key={plane.key} rotation-y={plane.node}>
          <group rotation-x={plane.shell.inclination}>
            <mesh material={m.orbit} rotation-x={Math.PI / 2} raycast={noRaycast}>
              <torusGeometry args={[plane.shell.radius, 0.004, 4, 96]} />
            </mesh>
            <group ref={(node) => { spinners.current[index] = node; }}>
              <points geometry={plane.geometry} material={m.satellite} raycast={noRaycast} />
            </group>
          </group>
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Central installation: the Frontier Observatory. Moon, Artemis II free-return path and Orion.  */
/* Supporting material only: not an exhibit and not a decision item.                            */
/* -------------------------------------------------------------------------------------------- */

/** An Orion crew module on its service module with four solar wings: a stylised model. */
function Orion() {
  return (
    <group raycast={noRaycast}>
      <mesh position={[0, 0.5, 0]} material={m.capsule} raycast={noRaycast}>
        <cylinderGeometry args={[0.16, 0.52, 0.58, 28]} />
      </mesh>
      <mesh position={[0, 0.19, 0]} material={m.heatShield} raycast={noRaycast}>
        <cylinderGeometry args={[0.53, 0.53, 0.05, 28]} />
      </mesh>
      <mesh position={[0, -0.24, 0]} material={m.capsule} raycast={noRaycast}>
        <cylinderGeometry args={[0.46, 0.46, 0.8, 28]} />
      </mesh>
      <mesh position={[0, -0.78, 0]} material={m.steel} raycast={noRaycast}>
        <coneGeometry args={[0.2, 0.32, 18, 1, true]} />
      </mesh>
      {[0, 1, 2, 3].map((wing) => (
        <group key={wing} rotation-y={Math.PI / 4 + (wing * Math.PI) / 2}>
          {[0, 1, 2].map((panel) => (
            <Block key={panel} position={[0.82 + panel * 0.62, -0.3, 0]} size={[0.58, 0.02, 0.36]} material={m.solar} />
          ))}
        </group>
      ))}
    </group>
  );
}

const TRAJECTORY_POINTS: Vec3[] = [
  [0.8, 4.9, -2.9],
  [1.6, 5.8, -4.3],
  [2.3, 6.6, -5.8],
  [2.7, 7.0, -6.7],
  [3.3, 7.55, -8.15],
  [4.35, 7.0, -7.7],
  [4.0, 6.4, -6.4],
  [3.0, 5.6, -4.8],
  [1.6, 4.8, -3.3],
  [0.75, 4.35, -2.8],
];

export function FrontierObservatory({ moon, orion, ceiling }: { moon: Vec3; orion: Vec3; ceiling: number }) {
  const traveller = useRef<Mesh>(null);
  const curve = useMemo(() => new CatmullRomCurve3(TRAJECTORY_POINTS.map((point) => new Vector3(...point)), false, 'centripetal'), []);
  const tube = useMemo(() => new TubeGeometry(curve, 160, 0.016, 6, false), [curve]);
  useEffect(() => () => tube.dispose(), [tube]);
  const clock = useRef(0);
  useRoomFrame((_, delta) => {
    clock.current = (clock.current + delta / 16) % 1;
    traveller.current?.position.copy(curve.getPointAt(clock.current));
  });
  const start = curve.getPointAt(0.42);

  return (
    <group raycast={noRaycast}>
      <mesh position={moon} material={m.moon} raycast={noRaycast}>
        <icosahedronGeometry args={[0.72, 3]} />
      </mesh>
      <mesh position={[moon[0], (ceiling + moon[1] + 0.72) / 2, moon[2]]} material={m.titanium} raycast={noRaycast}>
        <cylinderGeometry args={[0.01, 0.01, ceiling - moon[1] - 0.72, 6]} />
      </mesh>
      <mesh geometry={tube} material={m.trajectory} raycast={noRaycast} />
      {/* Starts near the far side of the Moon, so the still frame (reduced motion) reads as a voyage. */}
      <mesh ref={traveller} position={start} material={m.traveller} raycast={noRaycast}>
        <sphereGeometry args={[0.055, 12, 8]} />
      </mesh>
      <group position={orion} rotation={[0.35, 0.6, -0.95]}>
        <Orion />
      </group>
      {([-0.35, 0.35] as const).map((dx) => (
        <mesh key={dx} position={[orion[0] + dx, (ceiling + orion[1]) / 2, orion[2]]} material={m.titanium} raycast={noRaycast}>
          <cylinderGeometry args={[0.008, 0.008, ceiling - orion[1], 5]} />
        </mesh>
      ))}
    </group>
  );
}

/** The bronze compass ring under the Earth: the ocean floor below the orbit. */
export function FloorInlay({ position, radius }: { position: Vec3; radius: number }) {
  return (
    <group position={position} raycast={noRaycast}>
      <mesh position-y={0.006} rotation-x={-Math.PI / 2} material={m.inlay} raycast={noRaycast} receiveShadow>
        <circleGeometry args={[radius, 64]} />
      </mesh>
      {[1, 0.72, 0.46].map((scale) => (
        <mesh key={scale} position-y={0.012} rotation-x={-Math.PI / 2} material={m.bronze} raycast={noRaycast}>
          <ringGeometry args={[radius * scale - 0.05, radius * scale, 96]} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* E2: a Falcon 9 first stage on its landing pad, with a looping landing projection.            */
/* -------------------------------------------------------------------------------------------- */

const BOOSTER_HEIGHT = 6;
const BOOSTER_RADIUS = 0.28;

/** The booster's silhouette: interstage, grid fins, body, engine skirt and four legs. */
function BoosterShape({ body, dark, shadows = true }: { body: Material; dark: Material; shadows?: boolean }) {
  const bodyBottom = 0.72;
  const interstage = 0.55;
  const bodyHeight = BOOSTER_HEIGHT - bodyBottom - interstage;
  const legLength = 1.55;
  const legAngle = 0.62;
  return (
    <>
      <mesh position={[0, bodyBottom + bodyHeight / 2, 0]} material={body} castShadow={shadows}>
        <cylinderGeometry args={[BOOSTER_RADIUS, BOOSTER_RADIUS, bodyHeight, 32]} />
      </mesh>
      <mesh position={[0, BOOSTER_HEIGHT - interstage / 2, 0]} material={dark} castShadow={shadows}>
        <cylinderGeometry args={[BOOSTER_RADIUS, BOOSTER_RADIUS, interstage, 32]} />
      </mesh>
      <mesh position={[0, bodyBottom - 0.18, 0]} material={dark}>
        <cylinderGeometry args={[BOOSTER_RADIUS, BOOSTER_RADIUS * 0.94, 0.36, 32]} />
      </mesh>
      {/* The octaweb's ring of engine bells. */}
      {Array.from({ length: 9 }, (_, index) => {
        const ring = index === 0 ? 0 : 0.17;
        const angle = (index / 8) * Math.PI * 2;
        return (
          <mesh key={index} position={[Math.cos(angle) * ring, 0.3, Math.sin(angle) * ring]} material={dark}>
            <cylinderGeometry args={[0.035, 0.06, 0.12, 10]} />
          </mesh>
        );
      })}
      {[0, 1, 2, 3].map((side) => (
        <group key={side} rotation-y={(side * Math.PI) / 2}>
          {/* Grid fin near the top. */}
          <Block position={[BOOSTER_RADIUS + 0.15, BOOSTER_HEIGHT - 0.48, 0]} size={[0.3, 0.04, 0.26]} material={dark} />
          <group position={[BOOSTER_RADIUS, bodyBottom + 0.55, 0]} rotation-z={legAngle}>
            <mesh position={[0, -legLength / 2, 0]} material={dark} castShadow={shadows}>
              <boxGeometry args={[0.07, legLength, 0.05]} />
            </mesh>
          </group>
        </group>
      ))}
    </>
  );
}

export function FalconBooster({ position }: { position: Vec3 }) {
  const ghost = useRef<Group>(null);
  const flame = useRef<Mesh>(null);
  const clock = useRef(0);
  // A 9-second loop: the projection descends for 6 s with its engine lit, touches down and fades.
  useRoomFrame((_, delta) => {
    clock.current = (clock.current + delta / 9) % 1;
    const phase = clock.current;
    const descent = Math.min(phase / 0.66, 1);
    const eased = 1 - (1 - descent) ** 3;
    const opacity = phase < 0.08 ? phase / 0.08 : phase < 0.66 ? 1 : Math.max(0, 1 - (phase - 0.66) / 0.18);
    m.hologram.opacity = opacity * 0.32;
    m.plume.opacity = phase < 0.66 ? 0.55 * (1 - descent * 0.4) : 0;
    if (ghost.current) ghost.current.position.y = 1.9 * (1 - eased);
    if (flame.current) flame.current.scale.y = 0.6 + (1 - descent) * 0.8;
  });

  return (
    <group position={position}>
      <ContactShadow size={[2.2, 2.2]} />
      {/* Landing pad: a dark concrete disc with its painted ring. */}
      <mesh position-y={0.03} material={m.concrete} receiveShadow>
        <cylinderGeometry args={[1.55, 1.6, 0.06, 48]} />
      </mesh>
      <mesh position-y={0.064} rotation-x={-Math.PI / 2} material={m.padMark}>
        <ringGeometry args={[0.95, 1.08, 64]} />
      </mesh>
      <BoosterShape body={m.falconWhite} dark={m.falconBlack} />
      {/* The landing projection: a translucent replay of the descent, invisible at rest. */}
      <group ref={ghost} position-y={1.9} scale={1.03} raycast={noRaycast}>
        <BoosterShape body={m.hologram} dark={m.hologram} shadows={false} />
        <mesh ref={flame} position-y={0.05} rotation-x={Math.PI} material={m.plume} raycast={noRaycast}>
          <coneGeometry args={[0.2, 0.9, 16, 1, true]} />
        </mesh>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* E3: a Sentinel-1 radar satellite casting an illustrative radar swath on the floor.          */
/* -------------------------------------------------------------------------------------------- */

/** An illustrative radar picture: speckle, a bright glacier tongue and a dark flood plain. */
function radarTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (context) {
    const image = context.createImageData(256, 512);
    const next = random(1);
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 256; x++) {
        // A meandering bright ribbon (ice) and a dark lobe (smooth water) over speckled land.
        const ribbon = Math.abs(x - (128 + Math.sin(y / 46) * 54)) < 18 ? 70 : 0;
        const flood = (x - 70) ** 2 / 2200 + (y - 380) ** 2 / 5200 < 1 ? -70 : 0;
        const value = Math.max(0, Math.min(255, 70 + next() * 90 + ribbon + flood));
        const i = (y * 256 + x) * 4;
        image.data[i] = value * 0.85;
        image.data[i + 1] = value * 0.95;
        image.data[i + 2] = value;
        image.data[i + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function SentinelSatellite({ position, footprint, ceiling }: { position: Vec3; footprint: { center: Vec3; width: number; length: number }; ceiling: number }) {
  const sweep = useRef<Mesh>(null);
  const clock = useRef(0);
  const footprintMaterial = useMemo(
    () => new MeshBasicMaterial({ map: radarTexture(), transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false }),
    [],
  );
  const antennaLength = 5.2;
  // The radar beam: a translucent wedge from the antenna's lower edge to the footprint on the floor.
  const beam = useMemo(() => {
    const [ax, ay, az] = [position[0] - 0.62, position[1] - 0.18, position[2]];
    const [fx, , fz] = footprint.center;
    const half = antennaLength / 2;
    const reach = footprint.length / 2;
    const near = fx + footprint.width / 2;
    const far = fx - footprint.width / 2;
    const vertices = [
      ax, ay, az - half, ax, ay, az + half, near, 0.02, fz + reach,
      ax, ay, az - half, near, 0.02, fz + reach, near, 0.02, fz - reach,
      ax, ay, az - half, far, 0.02, fz - reach, far, 0.02, fz + reach,
      ax, ay, az - half, far, 0.02, fz + reach, ax, ay, az + half,
    ];
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    return geometry;
  }, [position, footprint]);
  useEffect(() => () => {
    beam.dispose();
    footprintMaterial.map?.dispose();
    footprintMaterial.dispose();
  }, [beam, footprintMaterial]);

  // The sweep line crosses the swath every 5 seconds, as the satellite flies along its track.
  useRoomFrame((_, delta) => {
    clock.current = (clock.current + delta / 5) % 1;
    if (sweep.current) sweep.current.position.z = footprint.center[2] + (clock.current - 0.5) * footprint.length;
  });

  return (
    <>
      <group position={position}>
        {/* Bus wrapped in gold foil. */}
        <Block position={[0, 0, 0]} size={[0.9, 0.9, 1.3]} material={m.foil} cast />
        {/* The long synthetic aperture radar antenna, tilted down toward its swath. */}
        <group position={[-0.56, 0, 0]} rotation-z={0.42}>
          <Block position={[0, 0, 0]} size={[0.07, 0.48, antennaLength]} material={m.radarPanel} cast />
          {Array.from({ length: 11 }, (_, index) => (
            <Block key={index} position={[-0.04, 0, -antennaLength / 2 + ((index + 0.5) * antennaLength) / 11]} size={[0.01, 0.46, 0.015]} material={m.falconBlack} />
          ))}
        </group>
        {/* Solar wing on a short boom. */}
        <Block position={[0.62, 0.1, 0]} size={[0.34, 0.05, 0.05]} material={m.titanium} />
        {[0, 1].map((panel) => (
          <Block key={panel} position={[1.25 + panel * 1.02, 0.1, 0]} size={[1, 0.025, 0.86]} material={m.solar} />
        ))}
        <mesh position={[0, (ceiling - position[1] + 0.45) / 2, 0]} material={m.titanium} raycast={noRaycast}>
          <cylinderGeometry args={[0.01, 0.01, ceiling - position[1] - 0.45, 5]} />
        </mesh>
      </group>
      <mesh geometry={beam} material={m.beam} raycast={noRaycast} />
      <mesh position={[footprint.center[0], 0.014, footprint.center[2]]} rotation-x={-Math.PI / 2} material={footprintMaterial}>
        <planeGeometry args={[footprint.width, footprint.length]} />
      </mesh>
      <mesh ref={sweep} position={[footprint.center[0], 0.02, footprint.center[2] - footprint.length / 2]} rotation-x={-Math.PI / 2} material={m.sweep} raycast={noRaycast}>
        <planeGeometry args={[footprint.width, 0.06]} />
      </mesh>
    </>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* E4: the DEEPSEA CHALLENGER, upright in an abyssal pool with rising bubbles.                   */
/* -------------------------------------------------------------------------------------------- */

const BUBBLES = 48;

export function DeepseaChallenger({ position }: { position: Vec3 }) {
  const bubbles = useRef<InstancedMesh>(null);
  const rings = useRef<(Mesh | null)[]>([]);
  const seeds = useMemo(() => {
    const next = random(2012);
    return Array.from({ length: BUBBLES }, () => ({
      x: (next() - 0.5) * 2.4,
      z: (next() - 0.5) * 2.4,
      y: next() * 5,
      speed: 0.25 + next() * 0.35,
      size: 0.02 + next() * 0.04,
    }));
  }, []);
  const dummy = useMemo(() => new Object3D(), []);

  // Place the bubbles once, so they also show when reduced motion stops the animation.
  useEffect(() => {
    const mesh = bubbles.current;
    if (!mesh) return;
    seeds.forEach((seed, index) => {
      dummy.position.set(seed.x, 0.3 + seed.y, seed.z);
      dummy.scale.setScalar(seed.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [seeds, dummy]);

  useRoomFrame((state, delta) => {
    const mesh = bubbles.current;
    if (mesh) {
      seeds.forEach((seed, index) => {
        seed.y = (seed.y + delta * seed.speed) % 5;
        dummy.position.set(seed.x + Math.sin(state.clock.elapsedTime + index) * 0.05, 0.3 + seed.y, seed.z);
        dummy.scale.setScalar(seed.size);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    rings.current.forEach((ring, index) => {
      if (!ring) return;
      const phase = (state.clock.elapsedTime * 0.12 + index / 3) % 1;
      ring.scale.setScalar(0.35 + phase * 0.65);
      (ring.material as MeshBasicMaterial).opacity = 0.25 * (1 - phase);
    });
  });

  const ringMaterials = useMemo(() => [0, 1, 2].map(() => m.caustic.clone()), []);
  useEffect(() => () => ringMaterials.forEach((material) => material.dispose()), [ringMaterials]);

  return (
    <group position={position}>
      {/* The abyssal pool with a bronze rim. */}
      <mesh position-y={0.01} rotation-x={-Math.PI / 2} material={m.abyss} receiveShadow>
        <circleGeometry args={[2.3, 64]} />
      </mesh>
      <mesh position-y={0.03} rotation-x={-Math.PI / 2} material={m.bronze}>
        <ringGeometry args={[2.3, 2.42, 96]} />
      </mesh>
      {ringMaterials.map((material, index) => (
        <mesh
          key={index}
          ref={(node) => { rings.current[index] = node; }}
          position-y={0.02 + index * 0.002}
          rotation-x={-Math.PI / 2}
          scale={0.35 + index * 0.22}
          material={material}
          raycast={noRaycast}
        >
          <ringGeometry args={[2.0, 2.08, 96]} />
        </mesh>
      ))}
      {/* Cradle. */}
      <Block position={[0, 0.2, 0]} size={[1.3, 0.4, 0.9]} material={m.steel} cast />
      {/* The upright green body, flattened like the real vehicle's beam. */}
      <mesh position={[0, 2.55, 0]} scale={[1.25, 1, 0.72]} material={m.challengerGreen} castShadow>
        <capsuleGeometry args={[0.42, 3.4, 8, 28]} />
      </mesh>
      {/* Pilot sphere at the foot. */}
      <mesh position={[0, 0.82, 0.36]} material={m.steel} castShadow>
        <sphereGeometry args={[0.36, 32, 16]} />
      </mesh>
      {/* Light boom with LED lamps. */}
      <Block position={[0, 1.35, 0.38]} size={[1.7, 0.08, 0.1]} material={m.steel} />
      {[-0.75, -0.4, 0.4, 0.75].map((x) => (
        <Block key={x} position={[x, 1.29, 0.44]} size={[0.14, 0.06, 0.04]} material={m.led} />
      ))}
      {/* Vertical thrusters. */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.62, 3.6, 0]} material={m.falconBlack}>
          <cylinderGeometry args={[0.1, 0.1, 0.34, 14]} />
        </mesh>
      ))}
      {/* A depth gauge: eleven titanium ticks, one per kilometre down to the Challenger Deep. */}
      <group position={[1.75, 0, -0.9]} raycast={noRaycast}>
        <Block position={[0, 2.4, 0]} size={[0.05, 4.6, 0.05]} material={m.titanium} />
        {Array.from({ length: 12 }, (_, km) => (
          <Block key={km} position={[0.08, 4.6 - km * 0.4, 0]} size={[km % 5 === 0 ? 0.22 : 0.12, 0.02, 0.03]} material={m.bronze} />
        ))}
      </group>
      <instancedMesh ref={bubbles} args={[undefined, undefined, BUBBLES]} material={m.bubble} raycast={noRaycast}>
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
    </group>
  );
}

