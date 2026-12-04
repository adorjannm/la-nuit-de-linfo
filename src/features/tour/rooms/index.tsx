'use client';

import type { ComponentType } from 'react';
import { ROOM_IDS, type RoomId, type RoomProps } from '../contracts';
import { DOOR_SIZE, PLINTH_HEIGHT, ROOM_LAYOUTS } from '../layout';
import { ROOM_THEMES } from '../theme';

/**
 * Stand-in rooms: a lit box per room so the engine can be built and driven before the real
 * architecture lands. Issue "Room kit & architecture" replaces this file; keep the `ROOMS` export.
 */
function PlaceholderRoom({ roomId }: RoomProps) {
  const layout = ROOM_LAYOUTS[roomId];
  const { width, depth, height } = layout.size;
  const theme = ROOM_THEMES[roomId];
  const wing = (width - DOOR_SIZE.width) / 2;
  const lintel = height - DOOR_SIZE.height;

  return (
    <group>
      {/* No lights here: the engine's rig lights every room from rooms/lights.ts. */}
      <mesh position={[0, -0.05, -depth / 2]}>
        <boxGeometry args={[width, 0.1, depth]} />
        <meshStandardMaterial color={theme.floor} roughness={0.6} />
      </mesh>
      <mesh position={[0, height + 0.05, -depth / 2]}>
        <boxGeometry args={[width, 0.1, depth]} />
        <meshStandardMaterial color={theme.wall} roughness={0.9} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (width / 2 + 0.05), height / 2, -depth / 2]}>
          <boxGeometry args={[0.1, height, depth]} />
          <meshStandardMaterial color={theme.wall} roughness={0.9} />
        </mesh>
      ))}
      {[0, -depth].map((z) => (
        <group key={z} position={[0, 0, z]}>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * (DOOR_SIZE.width / 2 + wing / 2), height / 2, 0]}>
              <boxGeometry args={[wing, height, 0.1]} />
              <meshStandardMaterial color={theme.wall} roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, DOOR_SIZE.height + lintel / 2, 0]}>
            <boxGeometry args={[DOOR_SIZE.width, lintel, 0.1]} />
            <meshStandardMaterial color={theme.trim} roughness={0.5} metalness={0.6} />
          </mesh>
        </group>
      ))}
      {layout.waypoints
        .filter((waypoint) => waypoint.kind === 'exhibit' || waypoint.kind === 'kiosk' || waypoint.kind === 'console')
        .map((waypoint) => {
          const [x, , z] = waypoint.target ?? waypoint.lookAt;
          return (
            <mesh key={waypoint.id} position={[x, PLINTH_HEIGHT / 2, z]}>
              <boxGeometry args={[1.2, PLINTH_HEIGHT, 1.2]} />
              <meshStandardMaterial color={theme.accent} emissive={theme.accent} emissiveIntensity={0.35} roughness={0.4} />
            </mesh>
          );
        })}
    </group>
  );
}

/** One component per room, drawn in room-local coordinates. The engine places and mounts them. */
export const ROOMS: Record<RoomId, ComponentType<RoomProps>> = Object.fromEntries(
  ROOM_IDS.map((id) => [id, PlaceholderRoom]),
) as Record<RoomId, ComponentType<RoomProps>>;
