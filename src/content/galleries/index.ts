import type { Gallery, GalleryId } from '@/domain/types';
import { beyondEarthGallery } from './beyond-earth';
import { essentialsGallery } from './essentials';
import { humanBodyGallery } from './human-body';
import { humanMindGallery } from './human-mind';
import { livingTogetherGallery } from './living-together';
import { planetGallery } from './planet';

/** Reviewed gallery content (D5/D6). A gallery missing here has no content yet. */
export const GALLERIES: Partial<Record<GalleryId, Gallery>> = {
  planet: planetGallery,
  'human-body': humanBodyGallery,
  'human-mind': humanMindGallery,
  'beyond-earth': beyondEarthGallery,
  'living-together': livingTogetherGallery,
  essentials: essentialsGallery,
};
