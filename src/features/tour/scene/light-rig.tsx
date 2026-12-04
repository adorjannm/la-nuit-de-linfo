'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Color, type Fog, type HemisphereLight, type PointLight, type SpotLight } from 'three';
import { LIGHT_SLOTS, ROOM_IDS, type LightSpec, type RoomId, type SceneQuality } from '../contracts';
import { roomOriginZ } from '../layout';
import { ROOM_LIGHTS } from '../rooms/lights';
import { ROOM_THEMES } from '../theme';
import { refreshShadows } from './adaptive';

const SPOT_SLOTS = Array.from({ length: LIGHT_SLOTS.spot }, (_, index) => index);
const POINT_SLOTS = Array.from({ length: LIGHT_SLOTS.point }, (_, index) => index);

const byKind = (kind: LightSpec['kind'], max: number) =>
  Object.fromEntries(
    ROOM_IDS.map((id) => [id, ROOM_LIGHTS[id].filter((spec) => spec.kind === kind).slice(0, max)]),
  ) as Record<RoomId, LightSpec[]>;

const SPOT_SPECS = byKind('spot', LIGHT_SLOTS.spot);
const POINT_SPECS = byKind('point', LIGHT_SLOTS.point);
const FOG_COLORS = Object.fromEntries(ROOM_IDS.map((id) => [id, new Color(ROOM_THEMES[id].fog)])) as Record<RoomId, Color>;

/**
 * Shadow casting never toggles at a doorway (that would recompile every material): the first two
 * spot slots cast for the whole visit if any room asks for it.
 */
export const RIG_CASTS_SHADOWS = ROOM_IDS.some((id) => SPOT_SPECS[id].slice(0, 2).some((spec) => spec.castShadow));
const SHADOW_SLOTS = 2;

/** Roughly 600 ms from one room's light to the next: down, re-aim in the dark, up. */
const FADE_RATE = 9;

const fillOf = (room: RoomId) => (room === 'hall' ? 1.5 : room === 'shop' ? 0.6 : 0.4);
const fogNear = (room: RoomId) => (room === 'hall' ? 20 : 10);
const fogFar = (room: RoomId) => (room === 'hall' ? 95 : 58);

interface RigProps {
  room: RoomId;
  quality: SceneQuality;
  /** False once the adaptive monitor gave shadows up (one recompile, then cheaper frames). */
  shadows?: boolean;
}

/**
 * Every real light of the museum: a constant set, re-aimed per room from `rooms/lights.ts`,
 * so no shader recompiles when the visitor walks through a door.
 */
export function LightRig({ room, quality, shadows: allowShadows = true }: RigProps) {
  const spots = useRef<(SpotLight | null)[]>([]);
  const points = useRef<(PointLight | null)[]>([]);
  const spotRooms = useRef<(RoomId | null)[]>([]);
  const pointRooms = useRef<(RoomId | null)[]>([]);
  const hemisphere = useRef<HemisphereLight>(null);

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-FADE_RATE * Math.min(delta, 0.1));
    const origin = roomOriginZ(room);

    for (const index of SPOT_SLOTS) {
      const light = spots.current[index];
      if (!light) continue;
      const spec = SPOT_SPECS[room][index];
      if (spotRooms.current[index] !== room) {
        if (light.intensity > 0.6) {
          light.intensity += (0 - light.intensity) * k;
          continue;
        }
        spotRooms.current[index] = room;
        light.intensity = 0;
        // The shadow maps are drawn on request: this light has just been re-aimed.
        if (index < SHADOW_SLOTS) refreshShadows();
        if (spec) {
          const target = spec.target ?? [spec.position[0], 0, spec.position[2]];
          light.position.set(spec.position[0], spec.position[1], spec.position[2] + origin);
          light.target.position.set(target[0], target[1], target[2] + origin);
          light.target.updateMatrixWorld();
          light.color.set(spec.color);
          light.angle = spec.angle ?? 0.5;
          light.penumbra = spec.penumbra ?? 0.6;
          light.distance = spec.distance ?? 0;
        }
      }
      light.intensity += ((spec?.intensity ?? 0) - light.intensity) * k;
    }

    for (const index of POINT_SLOTS) {
      const light = points.current[index];
      if (!light) continue;
      const spec = POINT_SPECS[room][index];
      if (pointRooms.current[index] !== room) {
        if (light.intensity > 0.6) {
          light.intensity += (0 - light.intensity) * k;
          continue;
        }
        pointRooms.current[index] = room;
        light.intensity = 0;
        if (spec) {
          light.position.set(spec.position[0], spec.position[1], spec.position[2] + origin);
          light.color.set(spec.color);
          light.distance = spec.distance ?? 0;
        }
      }
      light.intensity += ((spec?.intensity ?? 0) - light.intensity) * k;
    }

    const fill = hemisphere.current;
    if (fill) fill.intensity += (fillOf(room) - fill.intensity) * k * 0.5;
  });

  const shadows = quality === 'full' && RIG_CASTS_SHADOWS && allowShadows;

  return (
    <>
      <hemisphereLight ref={hemisphere} args={['#e8eeff', '#1b1712', 0.4]} />
      {SPOT_SLOTS.map((index) => (
        <spotLight
          key={index}
          ref={(light) => {
            spots.current[index] = light;
          }}
          intensity={0}
          decay={2}
          castShadow={shadows && index < SHADOW_SLOTS}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
      ))}
      {POINT_SLOTS.map((index) => (
        <pointLight
          key={index}
          ref={(light) => {
            points.current[index] = light;
          }}
          intensity={0}
          decay={2}
        />
      ))}
      {/* Procedural reflections: soft panels, no image files. */}
      <Environment resolution={64} frames={1} environmentIntensity={0.3}>
        <Lightformer form="rect" intensity={2} color="#fff1d6" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[9, 9, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#9fc4ff" position={[-7, 1.5, 0]} rotation-y={Math.PI / 2} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#ffd9a8" position={[7, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[7, 3, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#ffffff" position={[0, 2.5, -9]} scale={3} />
      </Environment>
    </>
  );
}

/** Clear colour and fog follow the room's theme, eased when the visitor changes room. */
export function Atmosphere({ room }: { room: RoomId }) {
  const background = useRef<Color>(null);
  const fog = useRef<Fog>(null);

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-4 * Math.min(delta, 0.1));
    background.current?.lerp(FOG_COLORS[room], k);
    const mist = fog.current;
    if (mist && background.current) {
      mist.color.copy(background.current);
      mist.near += (fogNear(room) - mist.near) * k;
      mist.far += (fogFar(room) - mist.far) * k;
    }
  });

  return (
    <>
      <color ref={background} attach="background" args={[ROOM_THEMES.entrance.fog]} />
      <fog ref={fog} attach="fog" args={[ROOM_THEMES.entrance.fog, 10, 58]} />
    </>
  );
}
