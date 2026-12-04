import { describe, expect, it } from 'vitest';
import { ROOM_IDS, TOPIC_IDS, type Deletions, type RoomId, type TopicId } from './contracts';
import {
  HALL_CENTER,
  HALL_SLOTS,
  HALL_STELE_RADIUS,
  HALL_VIEW_RADIUS,
  PORTAL_DEPTH,
  ROOM_LAYOUTS,
  furthestReachableRoom,
  getWaypoint,
  hallPoint,
  isRoomReachable,
  linkedLocation,
  nextRoom,
  previousRoom,
  roomOriginZ,
} from './layout';

const decided = (topics: readonly TopicId[]): Deletions =>
  Object.fromEntries(topics.map((topic) => [topic, `${topic}-x`]));

describe('layout', () => {
  it('has a layout for every room, filed under its own id', () => {
    for (const id of ROOM_IDS) expect(ROOM_LAYOUTS[id].id).toBe(id);
  });

  it('arrival waypoints exist in every room', () => {
    for (const id of ROOM_IDS) {
      const layout = ROOM_LAYOUTS[id];
      expect(getWaypoint(id, layout.arriveFromPrevious), `${id} arriveFromPrevious`).toBeDefined();
      expect(getWaypoint(id, layout.arriveFromNext), `${id} arriveFromNext`).toBeDefined();
    }
  });

  it('keeps waypoint ids unique and positions inside the room', () => {
    for (const id of ROOM_IDS) {
      const { size, waypoints } = ROOM_LAYOUTS[id];
      expect(new Set(waypoints.map((w) => w.id)).size).toBe(waypoints.length);
      for (const waypoint of waypoints) {
        const [x, z] = waypoint.position;
        expect(Math.abs(x), `${id}/${waypoint.id} x`).toBeLessThanOrEqual(size.width / 2);
        expect(z, `${id}/${waypoint.id} z`).toBeLessThanOrEqual(0);
        expect(z, `${id}/${waypoint.id} z`).toBeGreaterThanOrEqual(-size.depth);
      }
    }
  });

  it('door waypoints have doorTo and others do not', () => {
    for (const id of ROOM_IDS) {
      for (const waypoint of ROOM_LAYOUTS[id].waypoints) {
        if (waypoint.kind === 'door') expect(waypoint.doorTo, `${id}/${waypoint.id}`).toBeDefined();
        else expect(waypoint.doorTo).toBeUndefined();
      }
    }
  });

  it('gives each themed room four exhibit waypoints, slots 0..3', () => {
    for (const topic of TOPIC_IDS) {
      const slots = ROOM_LAYOUTS[topic].waypoints.filter((w) => w.kind === 'exhibit').map((w) => w.slot);
      expect(slots).toEqual([0, 1, 2, 3]);
    }
  });

  it('walking next from the entrance visits all ten rooms in order', () => {
    const visited: RoomId[] = [ROOM_IDS[0]];
    for (let room = nextRoom(ROOM_IDS[0]); room; room = nextRoom(room)) visited.push(room);
    expect(visited).toEqual([...ROOM_IDS]);
    expect(ROOM_IDS).toHaveLength(10);
    expect(nextRoom('shop')).toBeNull();
    expect(previousRoom('entrance')).toBeNull();
    expect(previousRoom('planet')).toBe('entrance');
  });

  it('links doors to the neighbour arrival spots', () => {
    expect(linkedLocation('entrance', 'next')).toEqual({ room: 'planet', waypoint: ROOM_LAYOUTS.planet.arriveFromPrevious });
    expect(linkedLocation('planet', 'previous')).toEqual({ room: 'entrance', waypoint: ROOM_LAYOUTS.entrance.arriveFromNext });
    expect(linkedLocation('shop', 'next')).toBeNull();
    expect(linkedLocation('entrance', 'previous')).toBeNull();
  });

  it('chains rooms along -Z with strictly decreasing origins and the right gaps', () => {
    expect(roomOriginZ('entrance')).toBe(0);
    for (let i = 1; i < ROOM_IDS.length; i++) {
      const before = ROOM_IDS[i - 1];
      const here = ROOM_IDS[i];
      expect(roomOriginZ(here)).toBeLessThan(roomOriginZ(before));
      expect(roomOriginZ(before) - roomOriginZ(here)).toBe(ROOM_LAYOUTS[before].size.depth + PORTAL_DEPTH);
    }
  });

  it('puts hall ring points on the ring', () => {
    expect(HALL_SLOTS).toHaveLength(8);
    HALL_SLOTS.forEach((_, index) => {
      for (const radius of [HALL_STELE_RADIUS, HALL_VIEW_RADIUS]) {
        const [x, z] = hallPoint(index, radius);
        const distance = Math.hypot(x - HALL_CENTER[0], z - HALL_CENTER[1]);
        expect(Math.abs(distance - radius)).toBeLessThan(0.02);
      }
    });
    for (const slot of HALL_SLOTS) {
      expect(getWaypoint('hall', slot === 'audit' ? 'audit' : `stele-${slot}`)).toBeDefined();
    }
  });

  it('follows the decisions for reachability', () => {
    expect(isRoomReachable('entrance', {})).toBe(true);
    expect(isRoomReachable('planet', {})).toBe(true);
    expect(isRoomReachable('society', {})).toBe(false);
    expect(isRoomReachable('society', decided(['planet']))).toBe(true);
    expect(isRoomReachable('hall', decided(TOPIC_IDS.slice(0, 6)))).toBe(false);
    expect(isRoomReachable('hall', decided(TOPIC_IDS))).toBe(true);
    expect(isRoomReachable('shop', decided(TOPIC_IDS))).toBe(true);
    // A later decision does not close an earlier gap.
    expect(isRoomReachable('health', decided(['society']))).toBe(false);
  });

  it('finds the furthest reachable room', () => {
    expect(furthestReachableRoom({})).toBe('planet');
    expect(furthestReachableRoom(decided(['planet']))).toBe('society');
    expect(furthestReachableRoom(decided(['planet', 'society', 'health']))).toBe('technology');
    expect(furthestReachableRoom(decided(['society']))).toBe('planet');
    expect(furthestReachableRoom(decided(TOPIC_IDS))).toBe('shop');
  });
});
