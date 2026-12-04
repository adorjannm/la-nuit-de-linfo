'use client';

import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useRef, useState } from 'react';
import type { Group, MeshBasicMaterial } from 'three';
import type { RoomId, WaypointDef } from '../contracts';
import { DOOR_SIZE, ROOM_LAYOUTS, canPass, getWaypoint, roomOriginZ } from '../layout';
import { useTourStore } from '../state/tour-store';
import { ROOM_THEMES } from '../theme';

const LOCKED_COLOR = '#8d939e';
/** Pixels the pointer may travel between press and release and still count as a click. */
const CLICK_SLOP = 6;

function volumeOf(waypoint: WaypointDef): { center: readonly [number, number, number]; size: [number, number, number] } {
  if (waypoint.kind === 'door') {
    return {
      center: [waypoint.position[0], DOOR_SIZE.height / 2, waypoint.position[1]],
      size: [DOOR_SIZE.width, DOOR_SIZE.height, 0.8],
    };
  }
  const center = waypoint.target ?? waypoint.lookAt;
  if (waypoint.kind === 'console') return { center, size: [DOOR_SIZE.width, DOOR_SIZE.height, 0.6] };
  if (waypoint.kind === 'exhibit') return { center, size: [2.2, 2.8, 2.2] };
  return { center, size: [2.2, 3.2, 2.2] };
}

function select(room: RoomId, waypoint: WaypointDef): void {
  const store = useTourStore.getState();
  if (!store.started) return;
  if (store.requestMove({ room, waypoint: waypoint.id })) return;
  // A sealed gate refuses: walk up to it instead.
  const sealed = waypoint.kind === 'door' && waypoint.doorTo === 'next' && !canPass(room, 'next', store.deletions);
  if (sealed && getWaypoint(room, 'gate')) store.requestMove({ room, waypoint: 'gate' });
}

function setCursor(event: ThreeEvent<PointerEvent>, cursor: string): void {
  const target = event.nativeEvent.target;
  if (target instanceof HTMLElement) target.style.cursor = cursor;
}

interface WaypointsProps {
  room: RoomId;
  /** The room's exit is sealed. */
  sealed: boolean;
  /** Draw the floor markers. Click volumes stay either way. */
  hints: boolean;
  /** Where the visitor stands: no marker under their feet. */
  standingAt: string | null;
  reducedMotion: boolean;
}

/** Floor markers and click volumes for every visible waypoint of the camera's room. */
export function Waypoints({ room, sealed, hints, standingAt, reducedMotion }: WaypointsProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const rings = useRef<(Group | null)[]>([]);
  const materials = useRef<(MeshBasicMaterial | null)[]>([]);
  const waypoints = ROOM_LAYOUTS[room].waypoints.filter((waypoint) => !waypoint.hidden);
  const accent = ROOM_THEMES[room].accent;
  const hoveredId = hovered?.startsWith(`${room}:`) ? hovered.slice(room.length + 1) : null;

  useFrame((frame) => {
    const time = reducedMotion ? 0 : frame.clock.elapsedTime;
    for (let index = 0; index < rings.current.length; index += 1) {
      const ring = rings.current[index];
      const material = materials.current[index];
      if (!ring || !material) continue;
      const locked = ring.userData.locked === true;
      const lit = ring.userData.hovered === true;
      const pulse = locked ? 0 : 0.5 + 0.5 * Math.sin(time * 1.6 + index * 0.9);
      const scale = (lit ? 1.18 : 1) + pulse * 0.08;
      ring.scale.set(scale, scale, scale);
      material.opacity = lit ? 1 : locked ? 0.45 : 0.5 + pulse * 0.3;
    }
  });

  return (
    <group position={[0, 0, roomOriginZ(room)]}>
      {waypoints.map((waypoint, index) => {
        const id = waypoint.id;
        const isDoor = waypoint.kind === 'door';
        const locked = isDoor && waypoint.doorTo === 'next' && sealed;
        const volume = volumeOf(waypoint);
        const handlers = {
          onClick: (event: ThreeEvent<MouseEvent>) => {
            event.stopPropagation();
            if (event.delta > CLICK_SLOP) return;
            select(room, waypoint);
          },
          onPointerOver: (event: ThreeEvent<PointerEvent>) => {
            event.stopPropagation();
            setHovered(`${room}:${id}`);
            setCursor(event, 'pointer');
          },
          onPointerOut: (event: ThreeEvent<PointerEvent>) => {
            setHovered((current) => (current === `${room}:${id}` ? null : current));
            setCursor(event, '');
          },
        };
        return (
          <group key={id}>
            {hints && standingAt !== id ? (
              <group
                ref={(group) => {
                  rings.current[index] = group;
                }}
                position={[waypoint.position[0], 0.03, waypoint.position[1]]}
                rotation-x={-Math.PI / 2}
                userData={{ locked, hovered: hoveredId === id }}
              >
                {/* Stands are round; doors are a diamond with an arrow head; a sealed exit is grey with a bar. */}
                <mesh rotation-z={isDoor ? Math.PI / 4 : 0}>
                  <ringGeometry args={isDoor ? [0.44, 0.52, 4] : [0.4, 0.46, 48]} />
                  <meshBasicMaterial
                    ref={(material) => {
                      materials.current[index] = material;
                    }}
                    color={locked ? LOCKED_COLOR : accent}
                    transparent
                    opacity={0.6}
                    depthWrite={false}
                    fog={false}
                  />
                </mesh>
                {locked ? (
                  <mesh>
                    <planeGeometry args={[0.46, 0.08]} />
                    <meshBasicMaterial color={LOCKED_COLOR} transparent opacity={0.7} depthWrite={false} fog={false} />
                  </mesh>
                ) : (
                  <mesh rotation-z={isDoor && waypoint.doorTo === 'previous' ? Math.PI : 0}>
                    {isDoor ? <circleGeometry args={[0.16, 3, Math.PI / 2]} /> : <circleGeometry args={[0.07, 20]} />}
                    <meshBasicMaterial color={accent} transparent opacity={0.85} depthWrite={false} fog={false} />
                  </mesh>
                )}
              </group>
            ) : null}
            <mesh position={[waypoint.position[0], 0.1, waypoint.position[1]]} visible={false} {...handlers}>
              <cylinderGeometry args={[0.75, 0.75, 0.2, 16]} />
            </mesh>
            <mesh position={[volume.center[0], volume.center[1], volume.center[2]]} visible={false} {...handlers}>
              <boxGeometry args={volume.size} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
