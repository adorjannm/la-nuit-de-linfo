/**
 * Gallery titles for the Decision Chamber, the Hall of Tomorrow and the letter (their items and
 * futures come from `@/features/decision/timeline-registry`). The six galleries are the six
 * walkable rooms, so their names come from the room chain.
 */
import type { GalleryId } from '@/domain/types';
import { ROOM_INFO } from '@/features/walkthrough/rooms/chain';

export function galleryTitle(id: GalleryId): string {
  return ROOM_INFO[id].title;
}
