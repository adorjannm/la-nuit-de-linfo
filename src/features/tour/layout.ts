/**
 * Level design of the museum: room sizes, bays and every place the visitor can stand.
 * Pure data, shared by the scene engine, the rooms and the HUD. Owned by the tech lead.
 *
 * Room-local coordinates (metres): x across (−left, +right when walking in), y up,
 * z from 0 at the entry door to −depth at the exit door. Rooms are chained along −Z with a
 * portal of PORTAL_DEPTH between them; `roomOriginZ` gives each room's world offset.
 */
import {
  ROOM_IDS,
  TOPIC_IDS,
  type Deletions,
  type RoomId,
  type RoomLayout,
  type Slot,
  type TopicId,
  type TourLocation,
  type WaypointDef,
} from './contracts';

export const EYE_HEIGHT = 1.62;
/** Length of the doorway tunnel between two rooms. */
export const PORTAL_DEPTH = 2;
/** Clear opening of every doorway, centred on x = 0. */
export const DOOR_SIZE = { width: 3.2, height: 3.8 } as const;

/* ───────────────────────────── Themed rooms ───────────────────────────── */

export const TOPIC_ROOM_SIZE = { width: 16, depth: 24, height: 7 } as const;

export interface Bay {
  slot: Slot;
  /** −1 = left wall, +1 = right wall. */
  side: -1 | 1;
  /** Plinth centre on the floor: [x, z]. The piece faces the room's centre line. */
  plinth: readonly [number, number];
  /** Where the visitor stands: [x, z]. */
  stand: readonly [number, number];
}

/** The four exhibit bays: two "past" bays near the entry, two "present" bays deeper in. */
export const BAYS: readonly Bay[] = [
  { slot: 0, side: -1, plinth: [-5.4, -7], stand: [-2.3, -7] },
  { slot: 1, side: 1, plinth: [5.4, -7], stand: [2.3, -7] },
  { slot: 2, side: -1, plinth: [-5.4, -14.5], stand: [-2.3, -14.5] },
  { slot: 3, side: 1, plinth: [5.4, -14.5], stand: [2.3, -14.5] },
];

/** Plinth top height: exhibit pieces sit on it. */
export const PLINTH_HEIGHT = 0.95;

function topicLayout(id: TopicId): RoomLayout {
  const { depth } = TOPIC_ROOM_SIZE;
  return {
    id,
    size: TOPIC_ROOM_SIZE,
    arriveFromPrevious: 'entry',
    arriveFromNext: 'return',
    waypoints: [
      { id: 'back', kind: 'door', label: 'Back to the previous room', position: [0, -0.9], lookAt: [0, 1.8, 4], doorTo: 'previous' },
      { id: 'entry', kind: 'stand', label: 'Room entrance', position: [0, -2.8], lookAt: [0, 1.9, -14] },
      ...BAYS.map((bay): WaypointDef => ({
        id: `item-${bay.slot}`,
        kind: 'exhibit',
        slot: bay.slot,
        label: `Exhibit ${bay.slot + 1}`,
        position: bay.stand,
        lookAt: [bay.plinth[0], 1.55, bay.plinth[1]],
        target: [bay.plinth[0], 1.5, bay.plinth[1]],
      })),
      { id: 'gate', kind: 'console', label: 'The sealed gate', position: [0, -19.6], lookAt: [0, 2, -depth], target: [0, 1.9, -depth + 0.2] },
      { id: 'return', kind: 'stand', label: 'By the gate', position: [0, -20.4], lookAt: [0, 1.8, -8], hidden: true },
      { id: 'exit', kind: 'door', label: 'Through the gate', position: [0, -depth + 0.7], lookAt: [0, 1.8, -depth - 4], doorTo: 'next' },
    ],
  };
}

/* ─────────────────────────────── Entrance ─────────────────────────────── */

/** The hologram stands in the middle of the lobby; it is light, so visitors walk through it. */
export const HOLOGRAM_CENTER: readonly [number, number] = [0, -10];

const entrance: RoomLayout = {
  id: 'entrance',
  size: { width: 16, depth: 20, height: 8 },
  arriveFromPrevious: 'spawn',
  arriveFromNext: 'return',
  waypoints: [
    { id: 'spawn', kind: 'stand', label: 'Lobby', position: [0, -3.2], lookAt: [0, 2.4, -10] },
    { id: 'hologram', kind: 'kiosk', label: 'The museum hologram', position: [0, -6.2], lookAt: [0, 2.5, -10], target: [0, 2.3, -10] },
    { id: 'return', kind: 'stand', label: 'By the gallery door', position: [0, -16.6], lookAt: [0, 2.4, -10], hidden: true },
    { id: 'exit', kind: 'door', label: 'Enter the galleries', position: [0, -19.3], lookAt: [0, 1.8, -24], doorTo: 'next' },
  ],
};

/* ─────────────────────────── Hall of Tomorrow ─────────────────────────── */

export const HALL_CENTER: readonly [number, number] = [0, -16];
export const HALL_STELE_RADIUS = 10;
export const HALL_VIEW_RADIUS = 6.2;
/** Eight places on the ring: the seven topics clockwise from the near left, then the audit desk. */
export const HALL_SLOTS = [...TOPIC_IDS, 'audit'] as const;
export type HallSlot = (typeof HALL_SLOTS)[number];

/** Angle of a ring slot around the hall centre: 0 faces the exit, ±π the entry. */
export function hallSlotAngle(index: number): number {
  return ((-157.5 + index * 45) * Math.PI) / 180;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

/** A point on the hall ring: [x, z] room-local. */
export function hallPoint(index: number, radius: number): [number, number] {
  const angle = hallSlotAngle(index);
  return [round2(radius * Math.sin(angle)), round2(HALL_CENTER[1] - radius * Math.cos(angle))];
}

const hall: RoomLayout = {
  id: 'hall',
  size: { width: 28, depth: 32, height: 11 },
  arriveFromPrevious: 'entry',
  arriveFromNext: 'return',
  waypoints: [
    { id: 'back', kind: 'door', label: 'Back to the previous room', position: [0, -0.9], lookAt: [0, 1.8, 4], doorTo: 'previous' },
    { id: 'entry', kind: 'stand', label: 'Hall entrance', position: [0, -3.2], lookAt: [0, 3.2, -16] },
    { id: 'core', kind: 'kiosk', label: 'The two timelines', position: [0, -10.6], lookAt: [0, 3.4, -16], target: [0, 3.2, -16] },
    ...HALL_SLOTS.map((slot, index): WaypointDef => {
      const [sx, sz] = hallPoint(index, HALL_STELE_RADIUS);
      return {
        id: slot === 'audit' ? 'audit' : `stele-${slot}`,
        kind: 'kiosk',
        label: slot === 'audit' ? 'Audit desk: can you trust this result?' : `2046 · ${slot}`,
        position: hallPoint(index, HALL_VIEW_RADIUS),
        lookAt: [sx, 2.2, sz],
        target: [sx, 2, sz],
      };
    }),
    { id: 'return', kind: 'stand', label: 'By the shop door', position: [0, -28.4], lookAt: [0, 3.2, -16], hidden: true },
    { id: 'exit', kind: 'door', label: 'To the gift shop', position: [0, -31.3], lookAt: [0, 1.8, -36], doorTo: 'next' },
  ],
};

/* ──────────────────────────────── Gift shop ───────────────────────────── */

const shop: RoomLayout = {
  id: 'shop',
  size: { width: 14, depth: 16, height: 5.5 },
  arriveFromPrevious: 'entry',
  arriveFromNext: 'entry',
  waypoints: [
    { id: 'back', kind: 'door', label: 'Back to the Hall of Tomorrow', position: [0, -0.9], lookAt: [0, 1.8, 4], doorTo: 'previous' },
    { id: 'entry', kind: 'stand', label: 'Shop entrance', position: [0, -2.8], lookAt: [0, 1.6, -10] },
    { id: 'shelf', kind: 'kiosk', label: 'Souvenirs from your 2046', position: [-2.2, -7.5], lookAt: [-6.4, 1.5, -7.5], target: [-6.2, 1.5, -7.5] },
    { id: 'guestbook', kind: 'kiosk', label: 'Guestbook', position: [2.2, -7.5], lookAt: [6.2, 1.3, -7.5], target: [6, 1.3, -7.5] },
    { id: 'exit', kind: 'door', label: 'Exit the museum', position: [0, -15.3], lookAt: [0, 1.8, -20], doorTo: 'next' },
  ],
};

/* ───────────────────────────────── Registry ───────────────────────────── */

export const ROOM_LAYOUTS: Record<RoomId, RoomLayout> = {
  entrance,
  planet: topicLayout('planet'),
  society: topicLayout('society'),
  health: topicLayout('health'),
  technology: topicLayout('technology'),
  culture: topicLayout('culture'),
  exploration: topicLayout('exploration'),
  sports: topicLayout('sports'),
  hall,
  shop,
};

export const START_LOCATION: TourLocation = { room: 'entrance', waypoint: 'spawn' };

const ORIGINS: Record<RoomId, number> = (() => {
  const origins = {} as Record<RoomId, number>;
  let z = 0;
  for (const id of ROOM_IDS) {
    origins[id] = z;
    z -= ROOM_LAYOUTS[id].size.depth + PORTAL_DEPTH;
  }
  return origins;
})();

/** World z of a room's entry door (its local origin). World x and y equal local x and y. */
export function roomOriginZ(room: RoomId): number {
  return ORIGINS[room];
}

/** Room-local [x, z] to world [x, z]. */
export function toWorld(room: RoomId, point: readonly [number, number]): [number, number] {
  return [point[0], point[1] + ORIGINS[room]];
}

export function isTopicRoom(room: RoomId): room is TopicId {
  return (TOPIC_IDS as readonly string[]).includes(room);
}

export function nextRoom(room: RoomId): RoomId | null {
  return ROOM_IDS[ROOM_IDS.indexOf(room) + 1] ?? null;
}

export function previousRoom(room: RoomId): RoomId | null {
  return ROOM_IDS[ROOM_IDS.indexOf(room) - 1] ?? null;
}

export function getWaypoint(room: RoomId, waypoint: string): WaypointDef | undefined {
  return ROOM_LAYOUTS[room]?.waypoints.find((candidate) => candidate.id === waypoint);
}

export function isValidLocation(location: TourLocation | null | undefined): location is TourLocation {
  return !!location && getWaypoint(location.room, location.waypoint) !== undefined;
}

/** Where a door leads: the arrival spot in the neighbouring room, or null at the museum's ends. */
export function linkedLocation(room: RoomId, doorTo: 'next' | 'previous'): TourLocation | null {
  const neighbour = doorTo === 'next' ? nextRoom(room) : previousRoom(room);
  if (!neighbour) return null;
  const layout = ROOM_LAYOUTS[neighbour];
  return { room: neighbour, waypoint: doorTo === 'next' ? layout.arriveFromPrevious : layout.arriveFromNext };
}

/** A themed room's gate stays sealed until the visitor has erased one of its four items. */
export function isGateOpen(room: RoomId, deletions: Deletions): boolean {
  return !isTopicRoom(room) || deletions[room] !== undefined;
}

/** Can the visitor use this door now? Going back is always allowed. */
export function canPass(room: RoomId, doorTo: 'next' | 'previous', deletions: Deletions): boolean {
  if (doorTo === 'previous') return previousRoom(room) !== null;
  return isGateOpen(room, deletions);
}

/** A room can be reached once every themed room before it has its decision. */
export function isRoomReachable(room: RoomId, deletions: Deletions): boolean {
  const index = ROOM_IDS.indexOf(room);
  return ROOM_IDS.slice(0, index).every((earlier) => isGateOpen(earlier, deletions));
}

/** The furthest room the visitor may stand in. */
export function furthestReachableRoom(deletions: Deletions): RoomId {
  let furthest: RoomId = ROOM_IDS[0];
  for (const id of ROOM_IDS) {
    if (!isRoomReachable(id, deletions)) break;
    furthest = id;
  }
  return furthest;
}
