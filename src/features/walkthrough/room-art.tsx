import { Environment, Lightformer } from '@react-three/drei';
import { memo, useMemo } from 'react';
import {
  BoxGeometry,
  Color,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  type Material,
} from 'three';

/*
 * The Planet room, built from original geometry. Every box shares one unit geometry scaled per
 * mesh, and every surface shares one material per finish, so the room compiles a handful of
 * programs and uploads one vertex buffer. These objects live for the page's lifetime; R3F does
 * not dispose objects passed in as props.
 */

export const ROOM_BACKGROUND = '#0d1813';
export const STATION_XS = [-3.7, 0, 3.7] as const;
export const PLINTH_Z = -3.35;

const unitBox = new BoxGeometry(1, 1, 1);

function standard(color: string, roughness: number, metalness = 0, extra: Partial<MeshStandardMaterial> = {}) {
  return Object.assign(new MeshStandardMaterial({ color, roughness, metalness }), extra);
}

function glow(color: string) {
  // Light sources read as light: skip tone mapping so they stay bright against the darker room.
  return new MeshBasicMaterial({ color: new Color(color), toneMapped: false });
}

export const finishes = {
  floor: standard('#6b604c', 0.42, 0.05),
  seam: standard('#3e3a31', 0.8),
  wall: standard('#2c4236', 0.88),
  wallShadow: standard('#16241e', 0.9),
  stone: standard('#c2b394', 0.62),
  plinth: standard('#d3c4a5', 0.5),
  brass: standard('#b8955a', 0.32, 0.85),
  brassDark: standard('#7c6236', 0.4, 0.8),
  ceiling: standard('#18251f', 0.92),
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
  hologram: standard('#66dcb4', 0.3, 0, {
    emissive: new Color('#2b9c74'),
    emissiveIntensity: 0.9,
    flatShading: true,
  }),
  hologramRing: standard('#81bfaa', 0.35, 0.3, { emissive: new Color('#1d5a46'), emissiveIntensity: 0.5 }),
} satisfies Record<string, Material>;

// Past glows amber, present green, future mint: a backlight per era behind each plinth.
const lightboxes = [
  { tint: '#3a2c1b', strength: 0.62 },
  { tint: '#1d3527', strength: 0.6 },
  { tint: '#163a35', strength: 0.7 },
].map(({ tint, strength }) =>
  new MeshStandardMaterial({ color: '#0a0f0c', roughness: 0.9, emissive: new Color(tint), emissiveIntensity: strength }),
);

type Finish = keyof typeof finishes;
type Vec3 = [number, number, number];

function Block({
  position,
  size,
  finish,
  rotation,
  shadows = true,
  cast = false,
}: {
  position: Vec3;
  size: Vec3;
  finish: Finish;
  rotation?: Vec3;
  shadows?: boolean;
  /** Cast into the shadow map. Only objects whose shadows land somewhere visible do. */
  cast?: boolean;
}) {
  return (
    <mesh
      geometry={unitBox}
      material={finishes[finish]}
      position={position}
      rotation={rotation}
      scale={size}
      castShadow={shadows && cast}
      receiveShadow={shadows}
    />
  );
}

// The room runs past the camera, so the view never looks out through an open front edge.
const ROOM_Z = 1.9;
const ROOM_LENGTH = 16.4;
const PILLAR_ZS = [-4.8, -1.6, 1.6, 4.8, 8];
const ROOM_HEIGHT = 4.4;

function GalleryArchitecture() {
  return (
    <group>
      {/* The floor only receives shadows; casting would just shadow its own underside. */}
      <mesh geometry={unitBox} material={finishes.floor} position={[0, -0.08, ROOM_Z]} scale={[13, 0.16, ROOM_LENGTH]} receiveShadow />
      {[-5.7, -4.25, -2.8, -1.35, 0.15, 1.65, 3.15, 4.65, 6.15, 7.65, 9.15].map((z) => (
        <Block key={z} position={[0, 0.002, z]} size={[12.9, 0.006, 0.014]} finish="seam" shadows={false} />
      ))}
      {[-5.7, -3.6, -1.2, 1.2, 3.6, 5.7].map((x) => (
        <Block
          key={x}
          position={[x, 0.003, ROOM_Z]}
          size={[0.014, 0.006, ROOM_LENGTH - 0.1]}
          finish={Math.abs(x) === 5.7 ? 'brass' : 'seam'}
          shadows={false}
        />
      ))}

      {/* Back wall with skirting, picture rail and cornice. */}
      <Block position={[0, 2.2, -6.17]} size={[13, ROOM_HEIGHT, 0.26]} finish="wall" />
      <Block position={[0, 0.13, -5.99]} size={[13, 0.26, 0.2]} finish="wallShadow" />
      <Block position={[0, 3.99, -5.93]} size={[13, 0.055, 0.2]} finish="brass" />
      <Block position={[0, 4.18, -5.9]} size={[13, 0.08, 0.22]} finish="stone" />

      {/* A lightbox behind each plinth silhouettes the exhibit. */}
      {STATION_XS.map((x, index) => (
        <group key={x} position={[x, 0, -5.95]}>
          <Block position={[0, 1.86, 0]} size={[2.98, 3.28, 0.1]} finish="wallShadow" />
          <mesh position={[0, 1.95, 0.056]} material={lightboxes[index]}>
            <planeGeometry args={[2.72, 2.9]} />
          </mesh>
          <Block position={[0, 3.52, 0.06]} size={[3.04, 0.1, 0.12]} finish="stone" />
          <Block position={[0, 0.2, 0.06]} size={[3.04, 0.1, 0.12]} finish="stone" />
          {[-1.51, 1.51].map((edge) => (
            <Block key={edge} position={[edge, 1.86, 0.06]} size={[0.07, 3.23, 0.12]} finish="stone" />
          ))}
          <Block position={[0, 3.4, 0.08]} size={[2.72, 0.03, 0.03]} finish="lampWarm" shadows={false} />
        </group>
      ))}

      {[-1, 1].map((side) => (
        <group key={side}>
          <Block position={[side * 6.42, 2.2, ROOM_Z - 0.05]} size={[0.16, ROOM_HEIGHT, ROOM_LENGTH - 0.1]} finish="wall" />
          <Block position={[side * 6.36, 0.18, ROOM_Z]} size={[0.26, 0.36, ROOM_LENGTH - 0.2]} finish="wallShadow" />
          <Block position={[side * 6.29, 1.14, ROOM_Z - 0.05]} size={[0.16, 0.045, ROOM_LENGTH - 0.1]} finish="brass" />
          {PILLAR_ZS.map((z) => (
            <group key={z}>
              <Block position={[side * 6.22, 2.15, z]} size={[0.29, 4.3, 0.35]} finish="stone" cast />
              <Block position={[side * 6.19, 0.18, z]} size={[0.42, 0.36, 0.56]} finish="stone" />
              <Block position={[side * 6.2, 4.02, z]} size={[0.4, 0.12, 0.54]} finish="brass" />
            </group>
          ))}
        </group>
      ))}

      <Ceiling />
    </group>
  );
}

/*
 * Coffered ceiling: dark beams over the pillars, lamp strips running over each station. The
 * pillar beside the camera gets no beam, so the nearest beam never fills the top of the view.
 */
const CEILING_BEAM_ZS = [-5.9, ...PILLAR_ZS.filter((z) => z < 6)];
// Lamp strips run from the back wall to just past the avatar's start, never over the camera.
const LAMP_Z = 0.15;
const LAMP_LENGTH = 11.7;

function Ceiling() {
  return (
    <group>
      <Block position={[0, ROOM_HEIGHT + 0.05, ROOM_Z]} size={[13, 0.1, ROOM_LENGTH]} finish="ceiling" shadows={false} />
      {CEILING_BEAM_ZS.map((z) => (
        <Block key={z} position={[0, ROOM_HEIGHT - 0.1, z]} size={[12.7, 0.2, 0.3]} finish="wallShadow" shadows={false} />
      ))}
      {STATION_XS.map((x) => (
        <group key={x}>
          <Block position={[x, ROOM_HEIGHT - 0.03, LAMP_Z]} size={[0.26, 0.05, LAMP_LENGTH]} finish="brassDark" shadows={false} />
          <Block position={[x, ROOM_HEIGHT - 0.065, LAMP_Z]} size={[0.14, 0.02, LAMP_LENGTH]} finish="lamp" shadows={false} />
        </group>
      ))}
    </group>
  );
}

function Plinth({ x }: { x: number }) {
  return (
    <group position={[x, 0, PLINTH_Z]}>
      <Block position={[0, 0.06, 0]} size={[1.94, 0.12, 1.33]} finish="wallShadow" cast />
      <Block position={[0, 0.48, 0]} size={[1.78, 0.73, 1.18]} finish="plinth" cast />
      <Block position={[0, 0.87, 0]} size={[1.88, 0.08, 1.26]} finish="brass" cast />
      <Block position={[0, 0.91, 0]} size={[1.78, 0.05, 1.18]} finish="wallShadow" cast />
      <mesh position={[0, 0.01, -1.05 - PLINTH_Z]} rotation={[-Math.PI / 2, 0, 0]} material={finishes.brass}>
        <ringGeometry args={[0.42, 0.45, 48]} />
      </mesh>
    </group>
  );
}

function SolarPanel() {
  return (
    <group position={[STATION_XS[0], 0, PLINTH_Z]}>
      <Block position={[0, 0.98, 0.055]} size={[0.94, 0.08, 0.46]} finish="brass" cast />
      <Block position={[0, 1.23, -0.04]} size={[0.08, 0.48, 0.18]} finish="wallShadow" cast />
      <group position={[0, 1.53, 0.045]} rotation={[-0.24, -0.14, 0]}>
        <Block position={[0, 0, 0]} size={[1.24, 0.92, 0.075]} finish="solarFrame" cast />
        <Block position={[0, 0, 0.038]} size={[1.16, 0.84, 0.01]} finish="solarGlass" cast />
        {[0, 1, 2, 3].map((column) => (
          <group key={column} position={[(column - 1.5) * 0.284, 0, 0.05]}>
            {[-0.273, 0, 0.273].map((y) => (
              <Block key={y} position={[0, y, 0]} size={[0.266, 0.255, 0.012]} finish="solarCell" cast />
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

function TransitionModel() {
  return (
    <group position={[STATION_XS[1], 0, PLINTH_Z]}>
      <Block position={[0, 0.97, 0]} size={[1.43, 0.085, 0.93]} finish="modelBase" cast />
      <Block position={[-0.46, 1.1, 0.18]} size={[0.28, 0.18, 0.29]} finish="stone" cast />
      <Block position={[-0.46, 1.21, 0.18]} size={[0.32, 0.05, 0.32]} finish="modelRoof" cast />
      <Block position={[0.51, 1.12, -0.11]} size={[0.23, 0.22, 0.22]} finish="modelLight" cast />
      <Block position={[0.56, 1.045, 0.12]} size={[0.21, 0.07, 0.23]} finish="modelGreen" cast />
      {[-0.33, 0.38].map((x) => (
        <Block key={x} position={[x, 1.019, 0.12]} size={[0.25, 0.021, 0.018]} finish="lampWarm" shadows={false} cast />
      ))}
      <group position={[-0.15, 0.99, -0.12]}>
        <mesh position={[0, 0.355, 0]} material={finishes.turbine} castShadow>
          <cylinderGeometry args={[0.025, 0.065, 0.71, 12]} />
        </mesh>
        <group position={[0, 0.73, 0.045]} rotation={[0, 0.18, -0.26]}>
          {[0, 1, 2].map((blade) => (
            <group key={blade} rotation={[0, 0, blade * Math.PI * 2 / 3]}>
              <Block position={[0, 0.17, 0]} size={[0.06, 0.32, 0.023]} finish="turbine" cast />
            </group>
          ))}
          <mesh material={finishes.brass} castShadow>
            <sphereGeometry args={[0.064, 16, 12]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function FutureSculpture() {
  return (
    <group position={[STATION_XS[2], 0, PLINTH_Z]}>
      <mesh position={[0, 0.985, 0]} material={finishes.brass} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.48, 0.105, 40]} />
      </mesh>
      <group position={[0, 1.51, 0]} rotation={[-0.09, -0.25, 0]}>
        <mesh material={finishes.brass} castShadow>
          <torusGeometry args={[0.49, 0.038, 12, 64]} />
        </mesh>
        <mesh rotation={[0, 0.94, -0.52]} material={finishes.hologramRing}>
          <torusGeometry args={[0.42, 0.02, 10, 56]} />
        </mesh>
        <mesh rotation={[0.17, 0.42, 0.2]} material={finishes.hologram} castShadow>
          <octahedronGeometry args={[0.26]} />
        </mesh>
      </group>
    </group>
  );
}

/* A warm track spotlight over each plinth; no shadow maps, so they cost one light each. */
function TrackLight({ x, color }: { x: number; color: string }) {
  const target = useMemo(() => new Object3D(), []);
  return (
    <>
      <primitive object={target} position={[x, 0.9, PLINTH_Z]} />
      <spotLight
        position={[x, ROOM_HEIGHT - 0.15, PLINTH_Z + 1.9]}
        target={target}
        color={color}
        intensity={34}
        distance={9}
        angle={0.5}
        penumbra={0.75}
        decay={2}
      />
    </>
  );
}

/*
 * A procedural environment filmed once into a cube map: ceiling strips and a soft front panel.
 * It gives the brass and the polished floor something to reflect without downloading an HDR.
 */
// Memoised: drei re-films the cube map and regenerates its PMREM whenever these children re-render.
const RoomEnvironment = memo(function RoomEnvironment() {
  return (
    <Environment frames={1} resolution={128} environmentIntensity={0.55}>
      <color attach="background" args={['#101a15']} />
      {STATION_XS.map((x) => (
        <Lightformer key={x} form="rect" intensity={3} color="#ffe1a8" position={[x, 4.5, ROOM_Z]} rotation-x={Math.PI / 2} scale={[0.6, 15, 1]} />
      ))}
      <Lightformer form="rect" intensity={1.1} color="#d9e8dc" position={[0, 2.4, 9]} scale={[12, 3, 1]} />
      <Lightformer form="rect" intensity={0.7} color="#c79c5d" position={[-7, 1.6, 0]} rotation-y={Math.PI / 2} scale={[12, 1.4, 1]} />
      <Lightformer form="rect" intensity={0.7} color="#c79c5d" position={[7, 1.6, 0]} rotation-y={-Math.PI / 2} scale={[12, 1.4, 1]} />
    </Environment>
  );
});

/**
 * `full` adds the shadow-casting key light and a track spotlight per plinth. `lite` is for
 * software renderers: the same room lit by the environment, hemisphere and key light only.
 */
// Memoised: the room is static, so station changes in the scene must not reconcile ~200 meshes.
export const RoomArt = memo(function RoomArt({ quality }: { quality: 'full' | 'lite' }) {
  const full = quality === 'full';
  return (
    <>
      <color attach="background" args={[ROOM_BACKGROUND]} />
      <fog attach="fog" args={[ROOM_BACKGROUND, 13, 30]} />
      <RoomEnvironment />
      {/* Without the spotlights, a stronger fill keeps the lite room as readable. */}
      <hemisphereLight args={['#cfe3d6', '#3b2f24', full ? 0.42 : 0.8]} />
      {/* One key light casts every shadow; its frustum hugs the room. */}
      <directionalLight
        position={[3.2, 9, 5.5]}
        intensity={1.35}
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
          <TrackLight x={STATION_XS[0]} color="#ffd6a0" />
          <TrackLight x={STATION_XS[1]} color="#ffe4b8" />
          <TrackLight x={STATION_XS[2]} color="#c8fbe8" />
        </>
      )}
      <GalleryArchitecture />
      {STATION_XS.map((x) => <Plinth key={x} x={x} />)}
      <SolarPanel />
      <TransitionModel />
      <FutureSculpture />
    </>
  );
});
