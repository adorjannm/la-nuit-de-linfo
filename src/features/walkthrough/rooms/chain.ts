import { ROUTES } from '@/domain/constants';
import type { Doorway } from './types';

/*
 * The chain of walkable rooms, in visiting order, with what the rest of the site needs to know
 * about each: its name, a line under the name, and the accent that tints its walls and its
 * doorway glow. Server-safe: no 3D code, so routes and metadata can import it.
 */

export const ROOM_IDS = ['planet', 'society', 'health', 'technology', 'culture', 'exploration'] as const;
export type RoomId = (typeof ROOM_IDS)[number];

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
  society: { title: 'Society', description: PREPARING, accent: '#c48b5c' },
  health: { title: 'Health', description: PREPARING, accent: '#7fb6c4' },
  technology: { title: 'Technology', description: PREPARING, accent: '#8f9bd6' },
  culture: { title: 'Culture', description: PREPARING, accent: '#c97a9a' },
  exploration: { title: 'Exploration', description: PREPARING, accent: '#d4b062' },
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

const ATRIUM: Neighbour = { href: ROUTES.museum, name: 'The Atrium', accent: '#8a7a5a' };
const HALL: Neighbour = { href: ROUTES.future, name: 'Hall of Tomorrow', accent: '#5fcfa8' };

function neighbour(id: RoomId): Neighbour {
  const { title, accent } = ROOM_INFO[id];
  return { href: roomRoute(id), name: title, accent };
}

/** The rooms beyond each doorway: the first room opens back onto the Atrium, the last onto the Hall. */
export function neighbours(id: RoomId): Record<Doorway, Neighbour> {
  const index = ROOM_IDS.indexOf(id);
  return {
    previous: index > 0 ? neighbour(ROOM_IDS[index - 1]) : ATRIUM,
    next: index < ROOM_IDS.length - 1 ? neighbour(ROOM_IDS[index + 1]) : HALL,
  };
}
