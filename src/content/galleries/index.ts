import type { Gallery, GalleryId } from '@/domain/types';
import { essentialsGallery } from './essentials';
import { planetGallery } from './planet';

/** Reviewed gallery content (D5/D6). A gallery missing here has no content yet. */
export const GALLERIES: Partial<Record<GalleryId, Gallery>> = {
  planet: planetGallery,
  essentials: essentialsGallery,
};
