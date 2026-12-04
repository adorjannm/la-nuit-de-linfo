/**
 * Gallery titles for the Decision Chamber, the Hall of Tomorrow and the letter (their items and
 * futures come from `@/features/decision/timeline-registry`).
 * Published galleries from `src/content/galleries/` (D5/D6) override the labelled demo
 * stand-ins; add each new gallery to `PUBLISHED_GALLERIES` as it lands. Once all six are
 * listed, delete `demo-galleries.ts`.
 */
import { essentialsGallery } from '@/content/galleries/essentials';
import { planetGallery } from '@/content/galleries/planet';
import { GALLERY_IDS } from '@/domain/constants';
import type { Gallery, GalleryId } from '@/domain/types';
import { DEMO_GALLERIES } from './demo-galleries';

const PUBLISHED_GALLERIES: Partial<Record<GalleryId, Gallery>> = {
  planet: planetGallery,
  essentials: essentialsGallery,
};

export const HALL_GALLERIES: Record<GalleryId, Gallery> = {
  ...DEMO_GALLERIES,
  ...PUBLISHED_GALLERIES,
};

/** Galleries still shown with demo placeholder text, in Hall order. */
export const DEMO_GALLERY_IDS: readonly GalleryId[] = GALLERY_IDS.filter(
  (id) => !PUBLISHED_GALLERIES[id],
);
export const USES_DEMO_CONTENT = DEMO_GALLERY_IDS.length > 0;

const FALLBACK_TITLES: Record<GalleryId, string> = {
  planet: 'The Planet',
  'human-body': 'The Human Body',
  'human-mind': 'The Human Mind',
  'beyond-earth': 'Beyond Earth',
  'living-together': 'Living Together',
  essentials: 'The Essentials',
};

export function galleryTitle(id: GalleryId): string {
  return HALL_GALLERIES[id]?.title ?? FALLBACK_TITLES[id];
}
