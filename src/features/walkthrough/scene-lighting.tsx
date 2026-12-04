import { Environment, Lightformer } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { memo, useEffect, useMemo, useRef } from 'react';
import { Object3D, type DirectionalLight } from 'three';
import type { SceneQuality } from './room-context';
import { ROOM_BACKGROUND, lampXs } from './room-shell';
import type { RoomSize } from './rooms/types';

/*
 * Lights that act on the whole scene, shared by the current room and, during a doorway walk, the
 * room joined to it. The key light points straight down, so turning the joined room about the
 * vertical axis does not change how it is lit: nothing shifts when the scene rebases on arrival.
 */

/** The floor area the key light's shadows must cover, in scene space. */
export interface SceneBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export function roomBounds({ width, depth }: RoomSize): SceneBounds {
  return { minX: -width / 2, maxX: width / 2, minZ: -depth / 2, maxZ: depth / 2 };
}

/*
 * A procedural environment filmed once into a cube map: the lamp strips and soft wall panels.
 * It gives brass and the floor something to reflect without downloading an HDR.
 */
// Filmed for a typical room, once: re-filming it for each room would stall the arrival frame.
const REFLECTED_ROOM: RoomSize = { width: 13, depth: 14, height: 4.6 };

// Memoised: drei re-films the cube map and regenerates its PMREM whenever these children re-render.
const RoomEnvironment = memo(function RoomEnvironment() {
  const size = REFLECTED_ROOM;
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

export function SceneLighting({ quality, size, bounds }: {
  quality: SceneQuality;
  /** The current room, for the key light's height. */
  size: RoomSize;
  /** Everything drawn: the current room, plus the joined room during a doorway walk. */
  bounds: SceneBounds;
}) {
  const full = quality === 'full';
  const get = useThree((state) => state.get);
  const target = useMemo(() => new Object3D(), []);
  const key = useRef<DirectionalLight>(null);
  const centreX = (bounds.minX + bounds.maxX) / 2;
  const centreZ = (bounds.minZ + bounds.maxZ) / 2;
  const reach = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ) / 2 + 1.5;
  const height = Math.max(size.height, 4) * 2 + 4;
  const fogNear = reach * 2.4;

  // The shadow frustum follows the bounds; redraw the shadow map whenever they change.
  useEffect(() => {
    const { gl, invalidate } = get();
    key.current?.shadow.camera.updateProjectionMatrix();
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [get, centreX, centreZ, reach]);

  return (
    <>
      <color attach="background" args={[ROOM_BACKGROUND]} />
      <fog attach="fog" args={[ROOM_BACKGROUND, fogNear, fogNear + 20]} />
      <RoomEnvironment />
      {/* Without the area lights, a stronger fill keeps the lite room as readable. */}
      <hemisphereLight args={['#cfe3d6', '#3b2f24', full ? 0.5 : 1]} />
      <primitive object={target} position={[centreX, 0, centreZ]} />
      {/* Straight down, so it lights a joined room turned about y exactly as it will after arrival. */}
      <directionalLight
        ref={key}
        position={[centreX, height, centreZ]}
        target={target}
        intensity={full ? 1.05 : 1.35}
        color="#ffe6c4"
        castShadow={full}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.025}
        shadow-radius={3}
        // Looking straight down, the shadow camera needs an up vector that is not vertical.
        shadow-camera-up={[0, 0, -1]}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={1}
        shadow-camera-far={height + 1}
      />
    </>
  );
}
