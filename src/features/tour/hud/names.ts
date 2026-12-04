import type { Deletions, RoomId, WaypointDef } from '../contracts';
import { MUSEUM, TOPICS } from '../content';
import { canPass, isTopicRoom, nextRoom, previousRoom } from '../layout';

export function roomName(room: RoomId): string {
  if (isTopicRoom(room)) return TOPICS[room].name;
  if (room === 'hall') return MUSEUM.hall.title;
  if (room === 'shop') return MUSEUM.shop.title;
  return 'Entrance';
}

export function roomMotto(room: RoomId): string {
  if (isTopicRoom(room)) return TOPICS[room].motto;
  if (room === 'hall') return 'Two versions of 2046';
  if (room === 'shop') return 'Souvenirs and the guestbook';
  return 'Where the visit begins';
}

export interface PlaceInfo {
  name: string;
  /** Why the place cannot be used now, if it cannot. */
  sealed?: string;
}

/** The visitor-facing name of a waypoint, refined with content. */
export function placeInfo(room: RoomId, waypoint: WaypointDef, deletions: Deletions): PlaceInfo {
  if (waypoint.kind === 'exhibit' && waypoint.slot !== undefined && isTopicRoom(room)) {
    const item = TOPICS[room].items[waypoint.slot];
    const erased = deletions[room] === item.id;
    return { name: `${item.yearLabel} · ${item.title}${erased ? ' (erased)' : ''}` };
  }
  if (waypoint.kind === 'door' && waypoint.doorTo) {
    const neighbour = waypoint.doorTo === 'next' ? nextRoom(room) : previousRoom(room);
    const name = neighbour
      ? `${waypoint.doorTo === 'next' ? 'Door to' : 'Back to'} ${roomName(neighbour)}`
      : waypoint.label;
    if (!canPass(room, waypoint.doorTo, deletions)) {
      return { name, sealed: 'Sealed. Erase one achievement at the gate to open it.' };
    }
    return { name };
  }
  if (room === 'hall' && waypoint.id.startsWith('stele-')) {
    const topic = waypoint.id.slice(6);
    if (isTopicRoom(topic as RoomId)) return { name: `2046 · ${TOPICS[topic as keyof typeof TOPICS].name}` };
  }
  if (waypoint.id === 'gate' && isTopicRoom(room)) {
    return { name: deletions[room] === undefined ? 'The sealed gate' : 'The open gate' };
  }
  return { name: waypoint.label };
}

export const signed = (value: number): string => (value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0');
