import { Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { memo, useMemo, useRef } from 'react';
import { AdditiveBlending, Color, MeshBasicMaterial, type Group } from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { RoomSurfaces, SceneQuality } from './room-context';
import { WALL_THICKNESS, type DoorFrame } from './room-geometry';
import { Block } from './room-kit';
import { doorwayGlowTexture } from './room-textures';
import type { Doorway, RoomSize, Vec3, Wall } from './rooms/types';

/*
 * The empty room every gallery starts from, built to its declared size: floor, four plaster walls
 * with openings for the doorways, a ceiling with lamp strips, cove light under the cornice, and a
 * short lit passage beyond each doorway. Everything inside is up to the room's contents.
 */

export const ROOM_BACKGROUND = '#0b1511';
const T = WALL_THICKNESS;
const WALLS: Wall[] = ['left', 'right', 'back', 'front'];
const OUT: Record<Wall, [number, number]> = { left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] };
const isSide = (wall: Wall) => wall === 'left' || wall === 'right';

interface Opening {
  from: number;
  to: number;
  height: number;
}

/** The solid stretches of a wall between its openings. */
function solidSpans(start: number, end: number, openings: Opening[]): [number, number][] {
  const spans: [number, number][] = [];
  let cursor = start;
  for (const { from, to } of [...openings].sort((a, b) => a.from - b.from)) {
    if (from > cursor) spans.push([cursor, from]);
    cursor = Math.max(cursor, to);
  }
  if (end > cursor) spans.push([cursor, end]);
  return spans;
}

/** A box lying along a wall: `along` is its centre on the wall's axis, `inset` its distance into the room. */
function alongWall(size: RoomSize, wall: Wall, along: number, y: number, length: number, height: number, thickness: number, inset: number) {
  const [ox, oz] = OUT[wall];
  const position: Vec3 = isSide(wall)
    ? [ox * (size.width / 2 - inset), y, along]
    : [along, y, oz * (size.depth / 2 - inset)];
  const box: Vec3 = isSide(wall) ? [thickness, height, length] : [length, height, thickness];
  return { position, size: box };
}

function WallWithOpenings({ wall, size, doors, surfaces }: { wall: Wall; size: RoomSize; doors: DoorFrame[]; surfaces: RoomSurfaces }) {
  // Side walls run past the corners to close them; end walls fit between the side walls.
  const half = isSide(wall) ? size.depth / 2 : size.width / 2;
  const openings = doors.map((door) => ({ from: door.along - door.width / 2, to: door.along + door.width / 2, height: door.height }));
  const solid = solidSpans(isSide(wall) ? -half - T : -half, isSide(wall) ? half + T : half, openings);
  const inside = solidSpans(-half, half, openings);
  const H = size.height;
  return (
    <group>
      {solid.map(([from, to]) => (
        <Block key={from} {...alongWall(size, wall, (from + to) / 2, H / 2, to - from, H, T, -T / 2)} material={surfaces.wall} />
      ))}
      {openings.map(({ from, to, height }) => (
        <Block key={`lintel${from}`} {...alongWall(size, wall, (from + to) / 2, (height + H) / 2, to - from, H - height, T, -T / 2)} material={surfaces.wall} />
      ))}
      {/* Skirting along the foot of the wall, stopping at the doorways. */}
      {inside.map(([from, to]) => (
        <Block key={`skirting${from}`} {...alongWall(size, wall, (from + to) / 2, 0.15, to - from, 0.3, 0.06, 0.03)} finish="wallShadow" />
      ))}
      {/* The cornice, with the cove light tucked under it: the visible source of the wall wash. */}
      <Block {...alongWall(size, wall, 0, H - 0.1, half * 2, 0.2, 0.26, 0.13)} finish="ceiling" shadows={false} />
      <Block {...alongWall(size, wall, 0, H - 0.215, half * 2 - 0.6, 0.025, 0.05, 0.2)} finish="lampWarm" shadows={false} />
    </group>
  );
}

/** Light spilling out of a passage: an additive veil, bright at the floor. */
function veil(colour: string) {
  return new MeshBasicMaterial({
    color: new Color(colour).lerp(new Color('#ffe1a8'), 0.55).multiplyScalar(1.1),
    map: doorwayGlowTexture(),
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}

/** Turns door space (+x out through the doorway, z along the wall) into room space. */
export function doorTransform(frame: DoorFrame): { position: Vec3; rotationY: number } {
  return { position: [frame.x, 0, frame.z], rotationY: Math.atan2(-frame.out[1], frame.out[0]) };
}

function DoorwayArt({ frame, surfaces, glow, light }: { frame: DoorFrame; surfaces: RoomSurfaces; glow: MeshBasicMaterial; light: boolean }) {
  const { position, rotationY } = doorTransform(frame);
  const { width: W, height: h } = frame;
  return (
    <group position={position} rotation-y={rotationY}>
      {/* Stone jambs and lintel, a brass threshold. */}
      {[-1, 1].map((end) => (
        <Block key={end} position={[0.02, h / 2, end * (W / 2 + 0.06)]} size={[0.24, h, 0.12]} material={surfaces.stone} cast />
      ))}
      <Block position={[0.02, h + 0.07, 0]} size={[0.24, 0.14, W + 0.24]} material={surfaces.stone} />
      <Block position={[T / 2, 0.012, 0]} size={[T + 0.1, 0.024, W]} material={surfaces.brass} />

      {/* The passage beyond: a short dark corridor ending in the next room's light. */}
      <group position={[T + 1.05, 0, 0]}>
        <Block position={[0, -0.05, 0]} size={[2.1, 0.1, W + 0.4]} material={surfaces.floor} />
        <Block position={[0, h + 0.05, 0]} size={[2.1, 0.1, W + 0.4]} finish="ceiling" shadows={false} />
        {[-1, 1].map((end) => (
          <Block key={end} position={[0, h / 2, end * (W / 2 + 0.1)]} size={[2.1, h, 0.2]} finish="wallShadow" />
        ))}
        <mesh position={[0.98, h / 2, 0]} rotation-y={-Math.PI / 2} material={glow}>
          <planeGeometry args={[W + 0.2, h]} />
        </mesh>
        <Block position={[1.02, h / 2, 0]} size={[0.04, h, W + 0.2]} finish="wallShadow" shadows={false} />
      </group>
      {light && <pointLight position={[0.6, 1.7, 0]} color={glow.color} intensity={5} distance={4.5} decay={2} />}
    </group>
  );
}

/** Lamp strips run front to back across the ceiling, about one every 4.5 m of width. */
function lampXs(size: RoomSize) {
  const count = Math.max(2, Math.round(size.width / 4.5));
  return Array.from({ length: count }, (_, index) => -size.width / 2 + (size.width * (index + 0.5)) / count);
}

/**
 * The ceiling and its lamps. The entrance orbit stays below it; should the camera still end up
 * above it, the ceiling is hidden rather than blocking the view of the room.
 */
function Ceiling({ size }: { size: RoomSize }) {
  const length = Math.max(size.depth - 3, 2);
  const y = size.height;
  const ceiling = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (ceiling.current) ceiling.current.visible = camera.position.y < y - 0.02;
  });
  return (
    <group ref={ceiling}>
      <Block position={[0, y + 0.05, 0]} size={[size.width + 2 * T, 0.1, size.depth + 2 * T]} finish="ceiling" shadows={false} />
      {lampXs(size).map((x) => (
        <group key={x}>
          <Block position={[x, y - 0.03, 0]} size={[0.26, 0.05, length]} finish="brassDark" shadows={false} />
          <Block position={[x, y - 0.065, 0]} size={[0.12, 0.02, length]} finish="lamp" shadows={false} />
        </group>
      ))}
    </group>
  );
}

/*
 * A procedural environment filmed once into a cube map: the lamp strips and soft wall panels.
 * It gives brass and the floor something to reflect without downloading an HDR.
 */
// Memoised: drei re-films the cube map and regenerates its PMREM whenever these children re-render.
const RoomEnvironment = memo(function RoomEnvironment({ size }: { size: RoomSize }) {
  const { width, depth, height } = size;
  return (
    <Environment frames={1} resolution={128} environmentIntensity={0.5}>
      <color attach="background" args={['#0e1813']} />
      {lampXs(size).map((x) => (
        <Lightformer key={x} form="rect" intensity={3} color="#ffe1a8" position={[x, height + 0.1, 0]} rotation-x={Math.PI / 2} scale={[0.5, depth - 3, 1]} />
      ))}
      <Lightformer form="rect" intensity={0.9} color="#d9e8dc" position={[0, height / 2, depth / 2 + 1]} rotation-y={Math.PI} scale={[width, 3, 1]} />
      <Lightformer form="rect" intensity={0.9} color="#d9e8dc" position={[0, height / 2, -depth / 2 - 1]} scale={[width, 3, 1]} />
      <Lightformer form="rect" intensity={0.6} color="#c79c5d" position={[-width / 2 - 1, 1.6, 0]} rotation-y={Math.PI / 2} scale={[depth, 1.4, 1]} />
      <Lightformer form="rect" intensity={0.6} color="#c79c5d" position={[width / 2 + 1, 1.6, 0]} rotation-y={-Math.PI / 2} scale={[depth, 1.4, 1]} />
    </Environment>
  );
});

// Area lights need their lookup tables once per page; the room module only ever loads in the browser.
if (typeof window !== 'undefined') RectAreaLightUniformsLib.init();

export interface RoomShellProps {
  quality: SceneQuality;
  size: RoomSize;
  surfaces: RoomSurfaces;
  doors: Record<Doorway, DoorFrame>;
  /** Accents of the rooms beyond each doorway, for the light in its passage. */
  doorAccents: Record<Doorway, string>;
}

/**
 * `full` adds area lights under the lamp strips and coves and a light in each doorway. `lite` is
 * for software renderers: the same room lit by the environment, hemisphere and key light only.
 */
// Memoised: the shell is static, so walking must not reconcile its meshes.
export const RoomShell = memo(function RoomShell({ quality, size, surfaces, doors, doorAccents }: RoomShellProps) {
  const full = quality === 'full';
  const glows = useMemo(
    () => ({ previous: veil(doorAccents.previous), next: veil(doorAccents.next) }),
    [doorAccents.previous, doorAccents.next],
  );
  const { width, depth, height } = size;
  const reach = Math.max(width, depth) / 2 + 1.5;
  const fogNear = Math.max(width, depth) * 1.2;
  const doorways = (Object.keys(doors) as Doorway[]).map((doorway) => ({ doorway, frame: doors[doorway] }));

  return (
    <>
      <color attach="background" args={[ROOM_BACKGROUND]} />
      <fog attach="fog" args={[ROOM_BACKGROUND, fogNear, fogNear + 20]} />
      <RoomEnvironment size={size} />
      {/* Without the area lights, a stronger fill keeps the lite room as readable. */}
      <hemisphereLight args={['#cfe3d6', '#3b2f24', full ? 0.42 : 0.9]} />
      {/* The key light casts the visitor's and the contents' shadows; its frustum hugs the room. */}
      <directionalLight
        position={[width * 0.25, height * 2 + 4, depth * 0.35]}
        intensity={full ? 1.05 : 1.35}
        color="#ffe6c4"
        castShadow={full}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.025}
        shadow-radius={3}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={1}
        shadow-camera-far={height * 2 + 4 + reach * 2}
      />
      {full && (
        <>
          {/* Area lights face down from the lamp strips and the coves (a rect light shines along its local -z). */}
          {lampXs(size).map((x) => (
            <rectAreaLight key={x} position={[x, height - 0.08, 0]} rotation-x={-Math.PI / 2} width={0.3} height={Math.max(depth - 3, 2)} color="#ffe6c4" intensity={3} />
          ))}
          {([-1, 1] as const).map((side) => (
            <rectAreaLight key={side} position={[side * (width / 2 - 0.4), height - 0.2, 0]} rotation-x={-Math.PI / 2} width={0.5} height={depth - 1} color="#ffd9a6" intensity={2.4} />
          ))}
          <rectAreaLight position={[0, height - 0.2, -depth / 2 + 0.4]} rotation-x={-Math.PI / 2} width={width - 1} height={0.5} color="#ffd9a6" intensity={2.4} />
        </>
      )}
      <Block position={[0, -0.08, 0]} size={[width + 2 * T, 0.16, depth + 2 * T]} material={surfaces.floor} />
      {WALLS.map((wall) => (
        <WallWithOpenings key={wall} wall={wall} size={size} surfaces={surfaces} doors={doorways.filter(({ frame }) => frame.wall === wall).map(({ frame }) => frame)} />
      ))}
      <Ceiling size={size} />
      {doorways.map(({ doorway, frame }) => (
        <DoorwayArt key={doorway} frame={frame} surfaces={surfaces} glow={glows[doorway]} light={full} />
      ))}
    </>
  );
});
