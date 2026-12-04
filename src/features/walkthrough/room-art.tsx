import { Environment, Lightformer } from '@react-three/drei';
import { memo, useMemo } from 'react';
import {
  AdditiveBlending,
  Color,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
} from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { GalleryId } from '@/domain/types';
import { ExhibitArt } from './exhibit-art';
import { Block, type Vec3 } from './room-kit';
import { contactShadowTexture, doorwayGlowTexture, roomSurfaces } from './room-textures';

/*
 * One gallery room: Past and Present on two plinths, the Future behind a sealed arch in the back
 * wall (its exhibits wait in the Hall of Tomorrow), and a doorway in each side wall to the
 * previous and next rooms. All geometry is original; surfaces use procedural textures.
 */

export const ROOM_BACKGROUND = '#0b1511';
/** Plinth centres. The Future arch sits on the centre line of the back wall. */
export const STATION_X = { past: -2.6, present: 2.6, future: 0 } as const;
export const PLINTH_Z = -3.35;
/** The back wall's front face, where the Future arch opens. */
export const ARCH_Z = -6.04;
/** Doorways in the side walls: their centre along the room and the walls' inner face. */
export const DOOR_Z = -3.2;
export const DOOR_X = 6.34;
/** Which side wall holds each doorway: the next room opens on the left, the previous on the right. */
export const DOOR_SIDE = { next: -1, previous: 1 } as const;
const DOOR_WIDTH = 1.6;
const DOOR_HEIGHT = 2.9;
const ARCH_WIDTH = 1.7;
const ARCH_HEIGHT = 3.1;

// The room runs past the camera, so the view never looks out through an open front edge.
const ROOM_Z = 1.9;
const ROOM_LENGTH = 16.4;
const ROOM_BACK = ROOM_Z - ROOM_LENGTH / 2;
const ROOM_FRONT = ROOM_Z + ROOM_LENGTH / 2;
const ROOM_HEIGHT = 4.4;
const PILLAR_ZS = [-4.8, -1.6, 1.6, 4.8, 8];

const ERA_TINT = { past: '#ffcf96', present: '#d7f2c8', future: '#a8f5dc' } as const;

type Surfaces = ReturnType<typeof roomMaterials>;

/** Textured materials for one room. The wall takes the gallery's accent colour. */
function roomMaterials(lite: boolean, accent: string) {
  const maps = roomSurfaces(lite);
  const wallColour = new Color(accent).lerp(new Color('#1c2a22'), 0.35);
  return {
    floor: new MeshStandardMaterial({
      color: '#857760',
      map: maps.floor.map,
      roughness: 1,
      roughnessMap: maps.floor.detail,
      bumpMap: maps.floor.detail,
      bumpScale: -1.2,
      metalness: 0.02,
    }),
    wall: new MeshStandardMaterial({
      color: wallColour,
      map: maps.plaster.map,
      roughness: 0.92,
      bumpMap: maps.plaster.detail,
      bumpScale: 0.8,
    }),
    stone: new MeshStandardMaterial({
      color: '#c6b593',
      map: maps.travertine.map,
      roughness: 0.66,
      bumpMap: maps.travertine.detail,
      bumpScale: 0.5,
    }),
    plinth: new MeshStandardMaterial({
      color: '#ddcfb2',
      map: maps.travertine.map,
      roughness: 0.48,
      bumpMap: maps.travertine.detail,
      bumpScale: 0.35,
    }),
    brass: new MeshStandardMaterial({
      color: '#c09a5c',
      map: maps.brushed.map,
      metalness: 0.88,
      roughness: 1,
      roughnessMap: maps.brushed.detail,
    }),
  };
}

const contactShadow = () =>
  new MeshBasicMaterial({ color: '#000000', alphaMap: contactShadowTexture(), transparent: true, depthWrite: false });

/** Light spilling out of an opening: an additive veil, bright at the floor. */
function veil(colour: string, strength: number) {
  return new MeshBasicMaterial({
    color: new Color(colour).multiplyScalar(strength),
    map: doorwayGlowTexture(),
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}

/** A wall with a rectangular opening, built as the three boxes around it. */
function WallWithOpening({
  length,
  opening,
  openingWidth,
  openingHeight,
  surface,
  place,
}: {
  length: [number, number];
  opening: number;
  openingWidth: number;
  openingHeight: number;
  surface: MeshStandardMaterial;
  place: (along: number, y: number, size: [number, number]) => { position: Vec3; size: Vec3 };
}) {
  const [start, end] = length;
  const before = [start, opening - openingWidth / 2];
  const after = [opening + openingWidth / 2, end];
  const pieces = [
    { span: before, y: ROOM_HEIGHT / 2, height: ROOM_HEIGHT },
    { span: after, y: ROOM_HEIGHT / 2, height: ROOM_HEIGHT },
    {
      span: [opening - openingWidth / 2, opening + openingWidth / 2],
      y: (openingHeight + ROOM_HEIGHT) / 2,
      height: ROOM_HEIGHT - openingHeight,
    },
  ];
  return (
    <>
      {pieces.map(({ span: [from, to], y, height }) => {
        const { position, size } = place((from + to) / 2, y, [to - from, height]);
        return <Block key={`${from}:${y}`} position={position} size={size} material={surface} />;
      })}
    </>
  );
}

function SideWall({ side, surfaces, glow }: { side: -1 | 1; surfaces: Surfaces; glow: MeshBasicMaterial }) {
  const x = side * 6.42;
  const segments: [number, number][] = [
    [ROOM_BACK, DOOR_Z - DOOR_WIDTH / 2],
    [DOOR_Z + DOOR_WIDTH / 2, ROOM_FRONT],
  ];
  return (
    <group>
      <WallWithOpening
        length={[ROOM_BACK, ROOM_FRONT]}
        opening={DOOR_Z}
        openingWidth={DOOR_WIDTH}
        openingHeight={DOOR_HEIGHT}
        surface={surfaces.wall}
        place={(z, y, [length, height]) => ({ position: [x, y, z], size: [0.16, height, length] })}
      />
      {segments.map(([from, to]) => (
        <group key={from}>
          <Block position={[side * 6.36, 0.18, (from + to) / 2]} size={[0.26, 0.36, to - from]} finish="wallShadow" />
          <Block position={[side * 6.29, 1.14, (from + to) / 2]} size={[0.16, 0.045, to - from]} material={surfaces.brass} />
        </group>
      ))}

      {/* Door frame: stone jambs and lintel, a brass threshold. */}
      {[-1, 1].map((end) => (
        <Block
          key={end}
          position={[side * 6.3, DOOR_HEIGHT / 2, DOOR_Z + end * (DOOR_WIDTH / 2 + 0.06)]}
          size={[0.24, DOOR_HEIGHT, 0.12]}
          material={surfaces.stone}
          cast
        />
      ))}
      <Block position={[side * 6.3, DOOR_HEIGHT + 0.07, DOOR_Z]} size={[0.24, 0.14, DOOR_WIDTH + 0.24]} material={surfaces.stone} />
      <Block position={[side * 6.42, 0.012, DOOR_Z]} size={[0.3, 0.024, DOOR_WIDTH]} material={surfaces.brass} />

      {/* The passage beyond: a short dark corridor ending in the next room's light. */}
      <group position={[side * 7.5, 0, DOOR_Z]}>
        <Block position={[0, -0.05, 0]} size={[2.1, 0.1, DOOR_WIDTH + 0.4]} material={surfaces.floor} />
        <Block position={[0, DOOR_HEIGHT + 0.05, 0]} size={[2.1, 0.1, DOOR_WIDTH + 0.4]} finish="ceiling" shadows={false} />
        {[-1, 1].map((end) => (
          <Block key={end} position={[0, DOOR_HEIGHT / 2, end * (DOOR_WIDTH / 2 + 0.1)]} size={[2.1, DOOR_HEIGHT, 0.2]} finish="wallShadow" />
        ))}
        <mesh position={[side * 0.98, DOOR_HEIGHT / 2, 0]} rotation-y={-side * Math.PI / 2} material={glow}>
          <planeGeometry args={[DOOR_WIDTH + 0.2, DOOR_HEIGHT]} />
        </mesh>
        <Block position={[side * 1.02, DOOR_HEIGHT / 2, 0]} size={[0.04, DOOR_HEIGHT, DOOR_WIDTH + 0.2]} finish="wallShadow" shadows={false} />
      </group>

      {PILLAR_ZS.map((z) => (
        <group key={z}>
          <Block position={[side * 6.22, 2.15, z]} size={[0.29, 4.3, 0.35]} material={surfaces.stone} cast />
          <Block position={[side * 6.19, 0.18, z]} size={[0.42, 0.36, 0.56]} material={surfaces.stone} />
          <Block position={[side * 6.2, 4.02, z]} size={[0.4, 0.12, 0.54]} material={surfaces.brass} />
        </group>
      ))}
      {/* The cove: a lit strip tucked under the cornice, the visible source of the wall wash. */}
      <Block position={[side * 6.3, 4.16, ROOM_Z - 1]} size={[0.05, 0.025, ROOM_LENGTH - 3]} finish="lampWarm" shadows={false} />
      <Block position={[side * 6.22, 4.2, ROOM_Z]} size={[0.24, 0.06, ROOM_LENGTH]} finish="ceiling" shadows={false} />
    </group>
  );
}

function BackWall({ surfaces, futureVeil }: { surfaces: Surfaces; futureVeil: MeshBasicMaterial }) {
  const lightboxes = useMemo(
    () => (['past', 'present'] as const).map((era) => new MeshStandardMaterial({
      color: '#070b09',
      roughness: 0.9,
      emissive: new Color(era === 'past' ? '#4a321a' : '#1f3d29'),
      emissiveIntensity: 0.75,
    })),
    [],
  );
  return (
    <group>
      <WallWithOpening
        length={[-6.5, 6.5]}
        opening={0}
        openingWidth={ARCH_WIDTH}
        openingHeight={ARCH_HEIGHT}
        surface={surfaces.wall}
        place={(x, y, [length, height]) => ({ position: [x, y, -6.17], size: [length, height, 0.26] })}
      />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block position={[side * 3.67, 0.13, -5.99]} size={[5.66, 0.26, 0.2]} finish="wallShadow" />
          <Block position={[side * 3.67, 3.99, -5.93]} size={[5.66, 0.055, 0.2]} material={surfaces.brass} />
        </group>
      ))}
      <Block position={[0, 4.18, -5.9]} size={[13, 0.08, 0.22]} material={surfaces.stone} />

      {/* A lightbox behind each plinth silhouettes the exhibit. */}
      {(['past', 'present'] as const).map((era, index) => (
        <group key={era} position={[STATION_X[era], 0, -5.95]}>
          <Block position={[0, 1.86, 0]} size={[2.98, 3.28, 0.1]} finish="wallShadow" />
          <mesh position={[0, 1.95, 0.056]} material={lightboxes[index]}>
            <planeGeometry args={[2.72, 2.9]} />
          </mesh>
          <Block position={[0, 3.52, 0.06]} size={[3.04, 0.1, 0.12]} material={surfaces.stone} />
          <Block position={[0, 0.2, 0.06]} size={[3.04, 0.1, 0.12]} material={surfaces.stone} />
          {[-1.51, 1.51].map((edge) => (
            <Block key={edge} position={[edge, 1.86, 0.06]} size={[0.07, 3.23, 0.12]} material={surfaces.stone} />
          ))}
          <Block position={[0, 3.4, 0.08]} size={[2.72, 0.03, 0.03]} finish="lampWarm" shadows={false} />
        </group>
      ))}

      {/* The Future arch: a sealed, glowing passage toward the Hall of Tomorrow. */}
      <group position={[0, 0, ARCH_Z]}>
        <Block position={[0, ARCH_HEIGHT / 2, -0.9]} size={[ARCH_WIDTH, ARCH_HEIGHT, 0.1]} finish="wallShadow" shadows={false} />
        {[-1, 1].map((side) => (
          <Block key={side} position={[side * (ARCH_WIDTH / 2 + 0.02), ARCH_HEIGHT / 2, -0.45]} size={[0.04, ARCH_HEIGHT, 0.9]} finish="wallShadow" />
        ))}
        <mesh position={[0, ARCH_HEIGHT / 2, -0.84]} material={futureVeil}>
          <planeGeometry args={[ARCH_WIDTH, ARCH_HEIGHT]} />
        </mesh>
        <mesh position={[0, ARCH_HEIGHT / 2, -0.2]} material={futureVeil}>
          <planeGeometry args={[ARCH_WIDTH, ARCH_HEIGHT]} />
        </mesh>
        {[-1, 1].map((side) => (
          <Block key={side} position={[side * (ARCH_WIDTH / 2 + 0.08), ARCH_HEIGHT / 2, 0.04]} size={[0.16, ARCH_HEIGHT, 0.14]} material={surfaces.brass} cast />
        ))}
        <Block position={[0, ARCH_HEIGHT + 0.08, 0.04]} size={[ARCH_WIDTH + 0.32, 0.16, 0.14]} material={surfaces.brass} />
        <Block position={[0, 0.012, -0.3]} size={[ARCH_WIDTH, 0.024, 0.7]} material={surfaces.brass} />
      </group>
    </group>
  );
}

/*
 * Coffered ceiling: dark beams over the pillars and a lamp strip over each plinth. The pillar
 * beside the camera gets no beam, so the nearest beam never fills the top of the view.
 */
const CEILING_BEAM_ZS = [-5.9, ...PILLAR_ZS.filter((z) => z < 6)];
// Lamp strips stop well short of the camera, so their near ends never cut across the top corners.
const LAMP_Z = -1.35;
const LAMP_LENGTH = 8.7;

function Ceiling() {
  return (
    <group>
      <Block position={[0, ROOM_HEIGHT + 0.05, ROOM_Z]} size={[13, 0.1, ROOM_LENGTH]} finish="ceiling" shadows={false} />
      {CEILING_BEAM_ZS.map((z) => (
        <Block key={z} position={[0, ROOM_HEIGHT - 0.1, z]} size={[12.7, 0.2, 0.3]} finish="wallShadow" shadows={false} />
      ))}
      {[STATION_X.past, STATION_X.present].map((x) => (
        <group key={x}>
          <Block position={[x, ROOM_HEIGHT - 0.03, LAMP_Z]} size={[0.26, 0.05, LAMP_LENGTH]} finish="brassDark" shadows={false} />
          <Block position={[x, ROOM_HEIGHT - 0.065, LAMP_Z]} size={[0.12, 0.02, LAMP_LENGTH]} finish="lamp" shadows={false} />
        </group>
      ))}
    </group>
  );
}

function Plinth({ x, surfaces, shadow }: { x: number; surfaces: Surfaces; shadow: MeshBasicMaterial }) {
  return (
    <group position={[x, 0, PLINTH_Z]}>
      <mesh position={[0, 0.004, 0]} rotation-x={-Math.PI / 2} material={shadow} renderOrder={1}>
        <planeGeometry args={[2.5, 1.9]} />
      </mesh>
      <Block position={[0, 0.06, 0]} size={[1.94, 0.12, 1.33]} finish="wallShadow" cast />
      <Block position={[0, 0.48, 0]} size={[1.78, 0.73, 1.18]} material={surfaces.plinth} cast />
      <Block position={[0, 0.87, 0]} size={[1.88, 0.08, 1.26]} material={surfaces.brass} cast />
      <Block position={[0, 0.91, 0]} size={[1.78, 0.05, 1.18]} finish="wallShadow" cast />
      <mesh position={[0, 0.01, -1.05 - PLINTH_Z]} rotation={[-Math.PI / 2, 0, 0]} material={surfaces.brass}>
        <ringGeometry args={[0.42, 0.45, 48]} />
      </mesh>
    </group>
  );
}

/* A warm track spotlight over each plinth. In the full tier it casts the exhibit's shadow. */
function TrackLight({ x, color, shadows }: { x: number; color: string; shadows: boolean }) {
  const target = useMemo(() => new Object3D(), []);
  return (
    <>
      <primitive object={target} position={[x, 0.9, PLINTH_Z]} />
      <spotLight
        position={[x, ROOM_HEIGHT - 0.15, PLINTH_Z + 1.9]}
        target={target}
        color={color}
        intensity={42}
        distance={9}
        angle={0.46}
        penumbra={0.8}
        decay={2}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
        shadow-camera-near={0.5}
        shadow-camera-far={7}
      />
    </>
  );
}

/*
 * A procedural environment filmed once into a cube map: the ceiling strips, the arch and soft
 * side panels. It gives the brass and the floor something to reflect without downloading an HDR.
 */
// Memoised: drei re-films the cube map and regenerates its PMREM whenever these children re-render.
const RoomEnvironment = memo(function RoomEnvironment() {
  return (
    <Environment frames={1} resolution={128} environmentIntensity={0.5}>
      <color attach="background" args={['#0e1813']} />
      {[STATION_X.past, STATION_X.present].map((x) => (
        <Lightformer key={x} form="rect" intensity={3} color="#ffe1a8" position={[x, 4.5, LAMP_Z]} rotation-x={Math.PI / 2} scale={[0.5, LAMP_LENGTH, 1]} />
      ))}
      <Lightformer form="rect" intensity={2.2} color={ERA_TINT.future} position={[0, 1.6, -7]} scale={[1.7, 3.1, 1]} />
      <Lightformer form="rect" intensity={0.9} color="#d9e8dc" position={[0, 2.4, 9]} scale={[12, 3, 1]} />
      <Lightformer form="rect" intensity={0.6} color="#c79c5d" position={[-7, 1.6, 0]} rotation-y={Math.PI / 2} scale={[12, 1.4, 1]} />
      <Lightformer form="rect" intensity={0.6} color="#c79c5d" position={[7, 1.6, 0]} rotation-y={-Math.PI / 2} scale={[12, 1.4, 1]} />
    </Environment>
  );
});

// Area lights need their lookup tables once per page; the room module only ever loads in the browser.
if (typeof window !== 'undefined') RectAreaLightUniformsLib.init();

export interface RoomArtProps {
  quality: 'full' | 'lite';
  galleryId: GalleryId;
  /** Theme accents of this room and of the rooms beyond each doorway. */
  accent: string;
  previousAccent: string;
  nextAccent: string;
}

/**
 * `full` adds shadow-casting track spotlights, soft area lights from the lightboxes and the arch,
 * and a light in each doorway. `lite` is for software renderers: the same room lit by the
 * environment, hemisphere and key light only, with half-resolution textures.
 */
// Memoised: the room is static, so station changes in the scene must not reconcile ~200 meshes.
export const RoomArt = memo(function RoomArt({ quality, galleryId, accent, previousAccent, nextAccent }: RoomArtProps) {
  const full = quality === 'full';
  const surfaces = useMemo(() => roomMaterials(!full, accent), [full, accent]);
  const shadow = useMemo(() => contactShadow(), []);
  const glows = useMemo(() => ({
    previous: veil(new Color(previousAccent).lerp(new Color('#ffe1a8'), 0.55).getStyle(), 1.1),
    next: veil(new Color(nextAccent).lerp(new Color('#ffe1a8'), 0.55).getStyle(), 1.1),
    future: veil(ERA_TINT.future, 0.42),
  }), [previousAccent, nextAccent]);

  return (
    <>
      <color attach="background" args={[ROOM_BACKGROUND]} />
      <fog attach="fog" args={[ROOM_BACKGROUND, 14, 32]} />
      <RoomEnvironment />
      {/* Without the spotlights and area lights, a stronger fill keeps the lite room as readable. */}
      <hemisphereLight args={['#cfe3d6', '#3b2f24', full ? 0.38 : 0.85]} />
      {/* The key light casts the avatar's shadow across the floor; its frustum hugs the room. */}
      <directionalLight
        position={[3.2, 9, 5.5]}
        intensity={full ? 1.05 : 1.35}
        color="#ffe6c4"
        castShadow={full}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.025}
        shadow-radius={3}
        shadow-camera-left={-7.5}
        shadow-camera-right={7.5}
        shadow-camera-top={7.5}
        shadow-camera-bottom={-7.5}
        shadow-camera-near={1}
        shadow-camera-far={26}
      />
      {full && (
        <>
          <TrackLight x={STATION_X.past} color="#ffd29a" shadows />
          <TrackLight x={STATION_X.present} color="#ffe8c2" shadows />
          {/* Area lights face into the room (a rect light shines along its local -z). */}
          {(['past', 'present'] as const).map((era) => (
            <rectAreaLight
              key={era}
              position={[STATION_X[era], 1.95, -5.85]}
              rotation-y={Math.PI}
              width={2.72}
              height={2.9}
              color={ERA_TINT[era]}
              intensity={1.6}
            />
          ))}
          <rectAreaLight
            position={[0, ARCH_HEIGHT / 2, ARCH_Z - 0.1]}
            rotation-y={Math.PI}
            width={ARCH_WIDTH}
            height={ARCH_HEIGHT}
            color={ERA_TINT.future}
            intensity={5}
          />
          {/* Cove lights under each cornice wash the side walls from the top down. */}
          {([-1, 1] as const).map((side) => (
            <rectAreaLight
              key={`cove${side}`}
              position={[side * 5.95, 4.22, ROOM_Z - 1]}
              rotation-x={-Math.PI / 2}
              width={0.5}
              height={ROOM_LENGTH - 3}
              color="#ffd9a6"
              intensity={2.4}
            />
          ))}
          {([-1, 1] as const).map((side) => (
            <pointLight
              key={side}
              position={[side * 6.9, 1.7, DOOR_Z]}
              color={side === DOOR_SIDE.next ? glows.next.color : glows.previous.color}
              intensity={5}
              distance={4.5}
              decay={2}
            />
          ))}
        </>
      )}
      <Block position={[0, -0.08, ROOM_Z]} size={[13, 0.16, ROOM_LENGTH]} material={surfaces.floor} />
      <BackWall surfaces={surfaces} futureVeil={glows.future} />
      <SideWall side={DOOR_SIDE.next} surfaces={surfaces} glow={glows.next} />
      <SideWall side={DOOR_SIDE.previous} surfaces={surfaces} glow={glows.previous} />
      <Ceiling />
      {(['past', 'present'] as const).map((station) => (
        <group key={station}>
          <Plinth x={STATION_X[station]} surfaces={surfaces} shadow={shadow} />
          <group position={[STATION_X[station], 0, PLINTH_Z]}>
            <ExhibitArt galleryId={galleryId} station={station} />
          </group>
        </group>
      ))}
    </>
  );
});
