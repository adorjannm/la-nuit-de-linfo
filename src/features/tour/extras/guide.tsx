'use client';

import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ComponentType } from 'react';
import {
  AdditiveBlending,
  CircleGeometry,
  CylinderGeometry,
  LatheGeometry,
  MeshBasicMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Group,
} from 'three';
import type { TourHint } from '@/domain/types';
import { emitCuratorEvent, subscribeToCuratorEvents } from '@/features/aura/events';
import { TOPICS } from '../content';
import type { RoomId, RoomProps, TourLocation } from '../contracts';
import { holoMaterial } from '../kit/hologram';
import { HOLOGRAM_CENTER, ROOM_LAYOUTS, getWaypoint, isGateOpen, isTopicRoom, roomOriginZ } from '../layout';
import { useTourStore } from '../state/tour-store';
import { ROOM_THEMES } from '../theme';

/**
 * AURA in the rooms: a figure of light who glides ahead of the visitor and waits beside the place
 * they are walking to. Drawn only in the active room; 11 draw calls, no lights, shared geometry.
 */

const ICE = '#8fdcff';
/** Odd opacities give the guide her own cached materials, so fading her never dims an exhibit. */
const BODY_OPACITY = 0.901;
const ACCENT_OPACITY = 0.502;
const GLIDE_SPEED = 4.5;
const SPEAK_SECONDS = 4;

interface Parts {
  body: BufferGeometry;
  neck: BufferGeometry;
  head: BufferGeometry;
  arm: BufferGeometry;
  eye: BufferGeometry;
  ring: BufferGeometry;
  disc: BufferGeometry;
}

const PROFILE: readonly (readonly [number, number])[] = [
  [0.002, 0.06],
  [0.06, 0.28],
  [0.13, 0.62],
  [0.165, 0.95],
  [0.15, 1.12],
  [0.19, 1.25],
  [0.25, 1.36],
  [0.21, 1.42],
  [0.07, 1.47],
];

function buildParts(lite: boolean): Parts {
  const around = lite ? 14 : 28;
  const arm = new CylinderGeometry(0.036, 0.022, 0.62, lite ? 6 : 10, 1, true);
  arm.translate(0, -0.31, 0);
  const disc = new CircleGeometry(0.55, lite ? 20 : 40);
  disc.rotateX(-Math.PI / 2);
  const ring = new TorusGeometry(1, 0.035, 6, lite ? 28 : 56);
  ring.rotateX(Math.PI / 2);
  return {
    body: new LatheGeometry(PROFILE.map(([r, y]) => new Vector2(r, y)), around),
    neck: new CylinderGeometry(0.045, 0.06, 0.1, lite ? 8 : 12, 1, true),
    head: new SphereGeometry(0.125, around, lite ? 10 : 18),
    arm,
    eye: new SphereGeometry(0.017, 8, 6),
    ring,
    disc,
  };
}

const partsCache: { full?: Parts; lite?: Parts } = {};
function getParts(lite: boolean): Parts {
  const key = lite ? 'lite' : 'full';
  return (partsCache[key] ??= buildParts(lite));
}

const EYE_MATERIAL = new MeshBasicMaterial({
  color: '#f2fbff',
  transparent: true,
  opacity: 0.95,
  blending: AdditiveBlending,
  depthWrite: false,
  toneMapped: false,
});

/**
 * Where she waits for a waypoint, chosen so she is in the picture without covering the piece.
 * At an exhibit: beside the plinth, on the visitor's left (the text panel opens on the right).
 * Elsewhere: a few steps ahead of the visitor and a step to their right.
 */
function spotFor(room: RoomId, waypoint: string): [number, number] {
  const { width, depth } = ROOM_LAYOUTS[room].size;
  const wp = getWaypoint(room, waypoint);
  if (!wp) return [1.2, -3];
  const [px, pz] = wp.position;
  let dx = wp.lookAt[0] - px;
  let dz = wp.lookAt[2] - pz;
  const length = Math.hypot(dx, dz) || 1;
  dx /= length;
  dz /= length;
  // The visitor's right is (-dz, dx) on the floor plan.
  let x: number;
  let z: number;
  if (wp.kind === 'exhibit') {
    x = wp.lookAt[0] + dz * 1.3 - dx * 0.2;
    z = wp.lookAt[2] - dx * 1.3 - dz * 0.2;
  } else {
    const ahead = Math.min(2.6, Math.max(1.2, length - 1.2));
    x = px + dx * ahead - dz * 1.2;
    z = pz + dz * ahead + dx * 1.2;
  }
  // Never in a wall, never in a doorway.
  x = Math.min(width / 2 - 1.3, Math.max(-width / 2 + 1.3, x));
  z = Math.min(-1.3, Math.max(-depth + 1.3, z));
  if ((z > -2.4 || z < -depth + 2.4) && Math.abs(x) < 2.2) x = x < 0 ? -2.2 : 2.2;
  return [x, z];
}

let asked = 0;

function hintFor(room: RoomId, started: boolean): TourHint {
  asked += 1;
  const base = { id: `guide-${room}-${asked}`, level: 'key' as const };
  if (!started) {
    return { ...base, title: 'I am AURA, your guide', text: 'Enter the museum and I will walk ahead of you, room by room.' };
  }
  if (isTopicRoom(room)) {
    const topic = TOPICS[room];
    if (isGateOpen(room, useTourStore.getState().deletions)) {
      return { ...base, title: topic.name, text: 'This gallery’s decision is made. The gate is ahead; I will wait there.' };
    }
    return {
      ...base,
      title: topic.name,
      text: 'Four real achievements from 2006 to 2026 stand in this gallery. Select a glowing marker and I will meet you there.',
    };
  }
  if (room === 'hall') {
    return {
      ...base,
      title: 'The Hall of Tomorrow',
      text: 'Cyan light is the 2046 on record; amber is yours. Select a stele and I will meet you there.',
    };
  }
  if (room === 'shop') {
    return { ...base, title: 'The gift shop', text: 'Souvenirs are on the left. The guestbook on the right keeps a word for the next visitors.' };
  }
  return {
    ...base,
    title: 'The lobby',
    text: 'The hologram in the middle explains the visit. The galleries begin through the door behind it; I will wait there.',
  };
}

function Figure({ roomId, quality, reducedMotion }: Omit<RoomProps, 'active'>) {
  const started = useTourStore((s) => s.started);
  const location = useTourStore((s) => s.location);
  const travel = useTourStore((s) => s.travel);

  const parts = getParts(quality === 'lite');
  const accent = ROOM_THEMES[roomId].accent;
  const bodyMaterial = holoMaterial(ICE, BODY_OPACITY);
  const accentMaterial = holoMaterial(accent, ACCENT_OPACITY);

  const target = useMemo<[number, number]>(() => {
    if (!started && roomId === 'entrance') return [HOLOGRAM_CENTER[0] + 2.3, HOLOGRAM_CENTER[1] + 1.2];
    const goal: TourLocation = travel && travel.room === roomId ? travel : location;
    if (goal.room !== roomId) return spotFor(roomId, ROOM_LAYOUTS[roomId].arriveFromPrevious);
    return spotFor(roomId, goal.waypoint);
  }, [roomId, started, location, travel]);

  const root = useRef<Group>(null);
  const figure = useRef<Group>(null);
  const head = useRef<Group>(null);
  const hand = useRef<Group>(null);
  const sweep = useRef<Group>(null);
  const motion = useRef({ x: 0, z: 0, placed: false, appear: 0, speak: 0, yaw: 0, lean: 0, raise: 0 });

  useEffect(
    () =>
      subscribeToCuratorEvents(() => {
        motion.current.speak = SPEAK_SECONDS;
      }),
    [],
  );
  useEffect(
    () => () => {
      document.body.style.cursor = '';
    },
    [],
  );

  useFrame((state, rawDelta) => {
    const group = root.current;
    const body = figure.current;
    if (!group || !body) return;
    const m = motion.current;
    const delta = Math.min(rawDelta, 0.1);
    const time = state.clock.elapsedTime;

    const dx = target[0] - m.x;
    const dz = target[1] - m.z;
    const distance = Math.hypot(dx, dz);
    let gliding = false;
    if (!m.placed || reducedMotion) {
      m.x = target[0];
      m.z = target[1];
      m.placed = true;
    } else if (distance > 0.02) {
      const step = Math.min(distance, GLIDE_SPEED * delta);
      m.x += (dx / distance) * step;
      m.z += (dz / distance) * step;
      gliding = distance > 0.25;
    }

    // Real time, not the clamped step: on a slow machine she must still finish materialising.
    m.appear = reducedMotion ? 1 : Math.min(1, m.appear + rawDelta / 0.9);
    m.speak = Math.max(0, m.speak - delta);
    const speaking = m.speak > 0;

    // Face the way she glides, then turn to the visitor.
    const camX = state.camera.position.x - m.x;
    const camZ = state.camera.position.z - roomOriginZ(roomId) - m.z;
    const wanted = gliding ? Math.atan2(dx, dz) : Math.atan2(camX, camZ);
    let turn = wanted - m.yaw;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const ease = reducedMotion ? 1 : Math.min(1, delta * 5);
    m.yaw += turn * ease;
    m.lean += ((gliding ? 0.16 : 0) - m.lean) * ease;
    m.raise += ((speaking ? 1 : 0) - m.raise) * ease;

    const bob = reducedMotion ? 0 : Math.sin(time * 1.1) * 0.025;
    group.position.set(m.x, 0, m.z);
    body.position.y = 0.05 + bob;
    body.rotation.set(m.lean, m.yaw, 0, 'YXZ');
    const grow = 0.7 + 0.3 * m.appear;
    body.scale.set(grow, m.appear * m.appear * 0.2 + 0.8 * m.appear + 0.001, grow);
    if (head.current) head.current.rotation.y = gliding ? turn * 0.4 : reducedMotion ? 0 : Math.sin(time * 0.4) * 0.12;
    if (hand.current) hand.current.rotation.z = 0.14 + m.raise * 2.1;
    if (sweep.current) {
      sweep.current.visible = m.appear < 1;
      sweep.current.position.y = 0.1 + m.appear * 1.8;
    }

    const pulse = speaking && !reducedMotion ? 0.3 + 0.2 * Math.sin(time * 6) : speaking ? 0.3 : 0;
    setGlow(accent, m.appear, pulse);
  });

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 6) return;
    event.stopPropagation();
    emitCuratorEvent({ type: 'tour-hint', hint: hintFor(roomId, useTourStore.getState().started) });
  };
  const onOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = 'pointer';
  };
  const onOut = () => {
    document.body.style.cursor = '';
  };

  return (
    <group ref={root} position={[target[0], 0, target[1]]}>
      {/* The projection on the floor: never a click target. */}
      <mesh geometry={parts.disc} material={accentMaterial} position={[0, 0.02, 0]} raycast={noRaycast} />
      <mesh geometry={parts.ring} material={accentMaterial} position={[0, 0.03, 0]} scale={0.55} raycast={noRaycast} />
      <group ref={sweep}>
        <mesh geometry={parts.ring} material={accentMaterial} scale={0.34} raycast={noRaycast} />
      </group>
      <group ref={figure} onClick={onClick} onPointerOver={onOver} onPointerOut={onOut}>
        <mesh geometry={parts.body} material={bodyMaterial} />
        <mesh geometry={parts.neck} material={bodyMaterial} position={[0, 1.5, 0]} />
        <mesh geometry={parts.ring} material={accentMaterial} position={[0, 1.4, 0]} scale={0.27} raycast={noRaycast} />
        <group ref={head} position={[0, 1.65, 0]}>
          <mesh geometry={parts.head} material={bodyMaterial} scale={[1, 1.14, 1]} />
          <mesh geometry={parts.eye} material={EYE_MATERIAL} position={[-0.045, 0.01, 0.112]} raycast={noRaycast} />
          <mesh geometry={parts.eye} material={EYE_MATERIAL} position={[0.045, 0.01, 0.112]} raycast={noRaycast} />
          <mesh geometry={parts.ring} material={accentMaterial} position={[0, 0.2, -0.02]} rotation={[0.22, 0, 0]} scale={0.2} raycast={noRaycast} />
        </group>
        <group position={[-0.25, 1.35, 0]} rotation={[0, 0, -0.14]}>
          <mesh geometry={parts.arm} material={bodyMaterial} />
        </group>
        <group ref={hand} position={[0.25, 1.35, 0]} rotation={[0, 0, 0.14]}>
          <mesh geometry={parts.arm} material={bodyMaterial} />
        </group>
      </group>
    </group>
  );
}

function noRaycast(): void {}

/** Fades and brightens her own materials (cache lookups only: nothing is created per frame). */
function setGlow(accent: string, appear: number, pulse: number): void {
  holoMaterial(ICE, BODY_OPACITY).uniforms.uOpacity.value = BODY_OPACITY * appear * (1 + pulse);
  holoMaterial(accent, ACCENT_OPACITY).uniforms.uOpacity.value = ACCENT_OPACITY * appear * (1 + pulse);
  EYE_MATERIAL.opacity = 0.95 * appear;
}

/** AURA in the rooms: the holographic guide who walks ahead of the visitor. Owned by the "guide" task. */
export const RoomGuide: ComponentType<RoomProps> = ({ roomId, active, quality, reducedMotion }) =>
  active ? <Figure roomId={roomId} quality={quality} reducedMotion={reducedMotion} /> : null;
