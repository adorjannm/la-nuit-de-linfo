import { EXPLORATION_REFLECTION } from '@/content/exhibits/exploration';
import { GALLERY_IDS, ROUTES } from '@/domain/constants';
import type { GalleryId } from '@/domain/types';
import { healthRoomIntro } from '@/content/exhibits/health';
import type { Doorway } from './types';

/*
 * The chain of walkable rooms, in visiting order, with what the rest of the site needs to know
 * about each: its name, a line under the name, and the accent that tints its walls and its
 * doorway glow. Server-safe: no 3D code, so routes and metadata can import it.
 */

/** The six gallery rooms (the gallery IDs), then the Decision Chamber, where the visitor decides. */
export const ROOM_IDS = [...GALLERY_IDS, 'chamber'] as const;
export type RoomId = (typeof ROOM_IDS)[number];

/** True for the six gallery rooms; false for the Decision Chamber. */
export function isGalleryRoom(id: RoomId): id is GalleryId {
  return id !== 'chamber';
}

export interface RoomInfo {
  title: string;
  description: string;
  accent: string;
}

const PREPARING = 'This room is being prepared. Walk around, then continue through a doorway.';

export const ROOM_INFO: Record<RoomId, RoomInfo> = {
  planet: {
    title: 'Planet',
    description:
      'The Earth Observatory. Four stations around a turning Earth: coal power, fast fashion, solar and wind power, and electric mobility. Humanity has developed powerful ways to transform its planet. But every environmental decision also affects the people, industries and cultures that depend on it.',
    accent: '#4f7d6c',
  },
  society: { title: 'Society', description: 'The Human Forum: how humanity connects, works, travels and learns, and what each advance costs.', accent: '#c48b5c' },
  health: { title: 'Health', description: healthRoomIntro, accent: '#7fb6c4' },
  technology: { title: 'Technology', description: 'The Innovation Engine: AI data centres, smartphones, facial recognition and autonomous machines. Technology extends what humanity can do. Its value depends not only on its power, but on how responsibly we develop and use it.', accent: '#8f9bd6' },
  culture: { title: 'Culture', description: PREPARING, accent: '#c97a9a' },
  exploration: { title: 'Exploration', description: `The Final Frontier, from the ocean depths to the Moon. ${EXPLORATION_REFLECTION}`, accent: '#d4b062' },
  chamber: {
    title: 'Decision Chamber',
    description:
      'The Book of Time lies open in the middle of the room. AURA gives you the power to change the timeline: walk to the book and erase one moment from each gallery. Its benefits and its costs both disappear from your 2046.',
    accent: '#5fcfa8',
  },
};

export function isRoomId(value: string): value is RoomId {
  return (ROOM_IDS as readonly string[]).includes(value);
}

export function roomRoute(id: RoomId) {
  return `/rooms/${id}/`;
}

export interface Neighbour {
  href: string;
  /** The room's name, as signed above its doorway. */
  name: string;
  accent: string;
}

/** Where the visit begins: the entrance's doorway opens into the first room. */
export const FIRST_ROOM_HREF = roomRoute(ROOM_IDS[0]);

const ENTRANCE: Neighbour = { href: ROUTES.entrance, name: 'The Entrance', accent: '#8a7a5a' };
const HALL: Neighbour = { href: ROUTES.future, name: 'Hall of Tomorrow', accent: '#ffe1a8' };

function neighbour(id: RoomId): Neighbour {
  const { title, accent } = ROOM_INFO[id];
  return { href: roomRoute(id), name: title, accent };
}

/** The walkable room beyond a doorway, or null where the chain ends (the entrance, the Hall). */
export function neighbourRoom(id: RoomId, doorway: Doorway): RoomId | null {
  const index = ROOM_IDS.indexOf(id) + (doorway === 'next' ? 1 : -1);
  return ROOM_IDS[index] ?? null;
}

/** In room `to`, the doorway that leads back to room `from`, if the two are neighbours. */
export function doorwayBack(from: RoomId, to: RoomId): Doorway | null {
  if (neighbourRoom(to, 'previous') === from) return 'previous';
  if (neighbourRoom(to, 'next') === from) return 'next';
  return null;
}

/** The rooms beyond each doorway: the first room opens back onto the entrance, the last (the Decision Chamber) onto the Hall. */
export function neighbours(id: RoomId): Record<Doorway, Neighbour> {
  const index = ROOM_IDS.indexOf(id);
  return {
    previous: index > 0 ? neighbour(ROOM_IDS[index - 1]) : ENTRANCE,
    next: index < ROOM_IDS.length - 1 ? neighbour(ROOM_IDS[index + 1]) : HALL,
  };
}
