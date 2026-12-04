import { GALLERIES } from '@/content/galleries';
import { GALLERY_IDS, ROUTES } from '@/domain/constants';
import type { GalleryId } from '@/domain/types';

export function walkthroughRoute(galleryId: GalleryId) {
  return `/museum/${galleryId}/walkthrough/`;
}

/** Galleries with content have a room, visited in the museum's gallery order. */
export const ROOM_IDS = GALLERY_IDS.filter((id) => GALLERIES[id] !== undefined);

export interface Neighbour {
  href: string;
  /** The room's name, as signed above its doorway. */
  name: string;
  accent: string;
}

const ATRIUM: Neighbour = { href: ROUTES.museum, name: 'The Atrium', accent: '#8a7a5a' };
const HALL: Neighbour = { href: ROUTES.future, name: 'Hall of Tomorrow', accent: '#5fcfa8' };

function room(id: GalleryId): Neighbour {
  const gallery = GALLERIES[id];
  return { href: walkthroughRoute(id), name: gallery?.title ?? id, accent: gallery?.theme.accent ?? ATRIUM.accent };
}

/** The rooms beyond each doorway: the first room opens back onto the Atrium, the last onto the Hall. */
export function neighbours(galleryId: GalleryId): { previous: Neighbour; next: Neighbour } {
  const index = ROOM_IDS.indexOf(galleryId);
  return {
    previous: index > 0 ? room(ROOM_IDS[index - 1]) : ATRIUM,
    next: index >= 0 && index < ROOM_IDS.length - 1 ? room(ROOM_IDS[index + 1]) : HALL,
  };
}
