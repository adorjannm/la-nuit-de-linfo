'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { RoomId, TourLocation } from '../contracts';
import {
  EYE_HEIGHT,
  HALL_CENTER,
  HOLOGRAM_CENTER,
  PORTAL_DEPTH,
  canPass,
  getWaypoint,
  linkedLocation,
  roomOriginZ,
} from '../layout';
import { useTourStore } from '../state/tour-store';

/** Head turns the visitor asked for since the last frame (radians). There is one camera, so one inbox. */
const pendingLook = { yaw: 0, pitch: 0 };

/** Drag and arrow keys: turn the head by this much on the next frame. */
export function turnHead(yaw: number, pitch: number): void {
  pendingLook.yaw += yaw;
  pendingLook.pitch += pitch;
}

function takeLook(rig: Rig | null): void {
  if (rig) {
    rig.userYaw += pendingLook.yaw;
    rig.userPitch = Math.min(
      PITCH_LIMIT - rig.basePitch,
      Math.max(-PITCH_LIMIT - rig.basePitch, rig.userPitch + pendingLook.pitch),
    );
  }
  pendingLook.yaw = 0;
  pendingLook.pitch = 0;
}

const WALK_SPEED = 2.8;
const PITCH_LIMIT = 1.15;
const FADE_SECONDS = 0.45;
const HALL_CLEARANCE = 4.6;
const TITLE = { y: 5.6, z: -2.6, lookY: 2.6 } as const;

type Ease = 'inout' | 'in' | 'out' | 'linear';

interface Rig {
  x: number;
  y: number;
  z: number;
  baseYaw: number;
  basePitch: number;
  userYaw: number;
  userPitch: number;
  finalYaw: number;
  finalPitch: number;
  fade: number;
  shownFade: number;
  placed: boolean;
  teleports: number;
  /** The visitor saw the title screen (hydrated, not started) just before this frame. */
  title: boolean;
  travel: TourLocation | null;
  walking: boolean;
  arriveAt: TourLocation | null;
  throughDoor: boolean;
  cameFromDoor: boolean;
  ax: number;
  az: number;
  cx: number;
  cz: number;
  bx: number;
  bz: number;
  fromY: number;
  t: number;
  duration: number;
  length: number;
  ease: Ease;
  room: RoomId;
}

function createRig(): Rig {
  return {
    x: 0,
    y: TITLE.y,
    z: TITLE.z,
    baseYaw: 0,
    basePitch: 0,
    userYaw: 0,
    userPitch: 0,
    finalYaw: 0,
    finalPitch: 0,
    fade: 1,
    shownFade: -1,
    placed: false,
    teleports: 0,
    title: false,
    travel: null,
    walking: false,
    arriveAt: null,
    throughDoor: false,
    cameFromDoor: false,
    ax: 0,
    az: 0,
    cx: 0,
    cz: 0,
    bx: 0,
    bz: 0,
    fromY: EYE_HEIGHT,
    t: 0,
    duration: 1,
    length: 0,
    ease: 'inout',
    room: 'entrance',
  };
}

const yawTo = (dx: number, dz: number) => Math.atan2(-dx, -dz);
const shortest = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
const smooth = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

function easeOf(mode: Ease, t: number): number {
  if (mode === 'in') return 1 - Math.cos((t * Math.PI) / 2);
  if (mode === 'out') return Math.sin((t * Math.PI) / 2);
  if (mode === 'linear') return t;
  return t * t * (3 - 2 * t);
}

/** Sets the destination and where the camera faces once it stands there. False for an unknown waypoint. */
function aimAt(rig: Rig, at: TourLocation): boolean {
  const waypoint = getWaypoint(at.room, at.waypoint);
  if (!waypoint) return false;
  const dx = waypoint.lookAt[0] - waypoint.position[0];
  const dz = waypoint.lookAt[2] - waypoint.position[1];
  rig.bx = waypoint.position[0];
  rig.bz = waypoint.position[1] + roomOriginZ(at.room);
  rig.finalYaw = yawTo(dx, dz);
  rig.finalPitch = Math.atan2(waypoint.lookAt[1] - EYE_HEIGHT, Math.hypot(dx, dz) || 1);
  return true;
}

function place(rig: Rig, at: TourLocation): boolean {
  if (!aimAt(rig, at)) return false;
  rig.x = rig.bx;
  rig.z = rig.bz;
  rig.y = EYE_HEIGHT;
  rig.baseYaw = rig.finalYaw;
  rig.basePitch = rig.finalPitch;
  rig.userYaw = 0;
  rig.userPitch = 0;
  rig.walking = false;
  rig.cameFromDoor = false;
  rig.fade = 1;
  return true;
}

function beginWalk(rig: Rig, to: TourLocation, arriveAt: TourLocation | null, seconds: number | null): boolean {
  rig.ax = rig.x;
  rig.az = rig.z;
  rig.fromY = rig.y;
  if (!aimAt(rig, to)) return false;
  const midX = (rig.ax + rig.bx) / 2;
  const midZ = (rig.az + rig.bz) / 2;
  // Curve towards the centre aisle rather than cutting across a bay.
  rig.cx = midX * 0.45;
  rig.cz = midZ;
  if (to.room === 'hall') {
    // Walk around the centrepiece of the Hall instead of through it.
    const hx = HALL_CENTER[0];
    const hz = HALL_CENTER[1] + roomOriginZ('hall');
    const sx = rig.bx - rig.ax;
    const sz = rig.bz - rig.az;
    const along = Math.min(1, Math.max(0, ((hx - rig.ax) * sx + (hz - rig.az) * sz) / (sx * sx + sz * sz || 1)));
    const px = rig.ax + sx * along - hx;
    const pz = rig.az + sz * along - hz;
    const distance = Math.hypot(px, pz);
    rig.cx = midX;
    if (distance < HALL_CLEARANCE && along > 0.05 && along < 0.95) {
      const nx = distance > 0.05 ? px / distance : 1;
      const nz = distance > 0.05 ? pz / distance : 0;
      const push = HALL_CLEARANCE * 2 - distance;
      rig.cx = hx + nx * push;
      rig.cz = hz + nz * push;
    }
  }
  const chord = Math.hypot(rig.bx - rig.ax, rig.bz - rig.az);
  const polygon = Math.hypot(rig.cx - rig.ax, rig.cz - rig.az) + Math.hypot(rig.bx - rig.cx, rig.bz - rig.cz);
  rig.length = (chord + polygon) / 2;
  rig.duration = seconds ?? Math.max(0.5, rig.length / WALK_SPEED);

  const waypoint = getWaypoint(to.room, to.waypoint);
  rig.throughDoor =
    arriveAt !== null &&
    waypoint?.kind === 'door' &&
    waypoint.doorTo !== undefined &&
    canPass(to.room, waypoint.doorTo, useTourStore.getState().deletions) &&
    linkedLocation(to.room, waypoint.doorTo) !== null;
  // Through a doorway the walk does not stop: ease in before it, out after it.
  rig.ease = rig.cameFromDoor ? (rig.throughDoor ? 'linear' : 'out') : rig.throughDoor ? 'in' : 'inout';
  rig.arriveAt = arriveAt;
  rig.t = 0;
  rig.walking = true;
  return true;
}

/** A move to a waypoint the layout does not know can never arrive: end it so the HUD is not left waiting. */
function abandonTravel(rig: Rig): void {
  rig.walking = false;
  rig.arriveAt = null;
  rig.travel = null;
  useTourStore.setState({ travel: null });
}

interface CameraRigProps {
  /** Opacity of the black veil over the canvas, 0..1. */
  onFade: (opacity: number) => void;
  reducedMotion: boolean;
  onRoom: (room: RoomId) => void;
}

/** The visitor's head: title drift, walking between waypoints, drag-to-look, teleports. */
export function CameraRig({ onFade, reducedMotion, onRoom }: CameraRigProps) {
  const rigRef = useRef<Rig | null>(null);

  useFrame((frame, delta) => {
    const rig = (rigRef.current ??= createRig());
    const store = useTourStore.getState();
    const damp = (rate: number) => 1 - Math.exp(-rate * delta);

    if (!store.hydrated || !store.started) {
      // Title state: a slow drift high in the lobby, facing the hologram.
      const time = reducedMotion ? 0 : frame.clock.elapsedTime;
      rig.title = store.hydrated;
      rig.placed = false;
      rig.walking = false;
      rig.x = Math.sin(time * 0.12) * 2.2;
      rig.y = TITLE.y + Math.sin(time * 0.2) * 0.25;
      rig.z = TITLE.z;
      const dx = HOLOGRAM_CENTER[0] - rig.x;
      const dz = HOLOGRAM_CENTER[1] - rig.z;
      rig.baseYaw = yawTo(dx, dz);
      rig.basePitch = Math.atan2(TITLE.lookY - rig.y, Math.hypot(dx, dz));
      rig.userYaw = 0;
      rig.userPitch = 0;
      rig.teleports = store.teleports;
      rig.travel = store.travel;
    } else {
      if (!rig.placed || rig.teleports !== store.teleports) {
        const glide =
          rig.title && rig.teleports === store.teleports && !reducedMotion && store.location.room === 'entrance';
        rig.title = false;
        rig.placed = true;
        rig.teleports = store.teleports;
        rig.travel = store.travel;
        rig.cameFromDoor = false;
        // The visit starts: glide down to where the visitor stands. Otherwise: a cut.
        if (glide) beginWalk(rig, store.location, null, 2.6);
        else place(rig, store.location);
      }

      if (store.travel !== rig.travel) {
        rig.travel = store.travel;
        if (store.travel) {
          if (reducedMotion) {
            if (place(rig, store.travel)) store.arrive(store.travel);
            else abandonTravel(rig);
          } else if (!beginWalk(rig, store.travel, store.travel, null)) {
            abandonTravel(rig);
          }
        }
      }

      if (rig.walking) {
        rig.t = Math.min(1, rig.t + delta / rig.duration);
        const p = easeOf(rig.ease, rig.t);
        const q = 1 - p;
        rig.x = q * q * rig.ax + 2 * q * p * rig.cx + p * p * rig.bx;
        rig.z = q * q * rig.az + 2 * q * p * rig.cz + p * p * rig.bz;
        const bob = Math.sin((p * rig.length * Math.PI * 2) / 1.5) * 0.028 * Math.sin(Math.PI * rig.t);
        rig.y = rig.fromY + (EYE_HEIGHT - rig.fromY) * smooth(p) + bob;
        const tx = 2 * q * (rig.cx - rig.ax) + 2 * p * (rig.bx - rig.cx);
        const tz = 2 * q * (rig.cz - rig.az) + 2 * p * (rig.bz - rig.cz);
        const travelYaw = Math.hypot(tx, tz) > 0.001 ? yawTo(tx, tz) : rig.finalYaw;
        const settle = rig.throughDoor ? 0 : smooth((p - 0.55) / 0.45);
        const wantYaw = travelYaw + shortest(rig.finalYaw - travelYaw) * settle;
        const wantPitch = rig.finalPitch * settle - 0.03 * (1 - settle);
        rig.baseYaw += shortest(wantYaw - rig.baseYaw) * damp(4.5);
        rig.basePitch += (wantPitch - rig.basePitch) * damp(4.5);
        rig.userYaw -= rig.userYaw * damp(3);
        rig.userPitch -= rig.userPitch * damp(3);
        if (rig.t >= 1) {
          rig.walking = false;
          rig.x = rig.bx;
          rig.z = rig.bz;
          rig.cameFromDoor = rig.throughDoor;
          const arrived = rig.arriveAt;
          rig.arriveAt = null;
          if (arrived) store.arrive(arrived);
        }
      } else {
        rig.y += (EYE_HEIGHT - rig.y) * damp(6);
        rig.baseYaw += shortest(rig.finalYaw - rig.baseYaw) * damp(5);
        rig.basePitch += (rig.finalPitch - rig.basePitch) * damp(5);
      }

      // Drag and arrow keys turn the head from the current stop: yaw free, pitch clamped.
      takeLook(rig);
    }
    takeLook(null);

    frame.camera.position.set(rig.x, rig.y, rig.z);
    frame.camera.rotation.set(rig.basePitch + rig.userPitch, rig.baseYaw + rig.userYaw, 0, 'YXZ');

    // Which room the camera is in: it changes halfway through a portal.
    const now = useTourStore.getState();
    let room = now.location.room;
    if (now.travel && now.travel.room !== room) {
      const forward = roomOriginZ(now.travel.room) < roomOriginZ(room);
      const boundary = roomOriginZ(forward ? now.travel.room : room) + PORTAL_DEPTH / 2;
      if (forward ? rig.z < boundary : rig.z > boundary) room = now.travel.room;
    }
    if (room !== rig.room) {
      rig.room = room;
      onRoom(room);
    }

    if (rig.fade > 0) rig.fade = Math.max(0, rig.fade - delta / FADE_SECONDS);
    if (rig.fade !== rig.shownFade) {
      rig.shownFade = rig.fade;
      onFade(rig.fade);
    }
  });

  return null;
}
