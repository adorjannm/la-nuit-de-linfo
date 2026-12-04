/**
 * The gallery content the Hall of Tomorrow, the letter and the Council read from.
 * Published galleries from `src/content/galleries/` (D5/D6) override the labelled demo
 * stand-ins; add each new gallery to `PUBLISHED_GALLERIES` as it lands. Once all six are
 * listed, delete `demo-galleries.ts`.
 */
import { beyondEarthGallery } from '@/content/galleries/beyond-earth';
import { essentialsGallery } from '@/content/galleries/essentials';
import { humanBodyGallery } from '@/content/galleries/human-body';
import { humanMindGallery } from '@/content/galleries/human-mind';
import { livingTogetherGallery } from '@/content/galleries/living-together';
import { planetGallery } from '@/content/galleries/planet';
import { GALLERY_IDS } from '@/domain/constants';
import type { Gallery, GalleryId, InvestmentTier, StrategyId } from '@/domain/types';
import { DEMO_GALLERIES } from './demo-galleries';

const PUBLISHED_GALLERIES: Partial<Record<GalleryId, Gallery>> = {
  planet: planetGallery,
  'human-body': humanBodyGallery,
  'human-mind': humanMindGallery,
  'beyond-earth': beyondEarthGallery,
  'living-together': livingTogetherGallery,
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

export function strategyLabel(id: GalleryId, strategy: StrategyId): string {
  const option = HALL_GALLERIES[id]?.dilemma.options.find((o) => o.id === strategy);
  return option?.label ?? `Path ${strategy.toUpperCase()}`;
}

export const TIER_LABELS: Record<InvestmentTier, string> = {
  none: 'Not prioritized',
  limited: 'Limited investment',
  moderate: 'Moderate investment',
  high: 'High investment',
};

/** 0–3, used for meters and the central visualization. */
export const TIER_LEVEL: Record<InvestmentTier, number> = {
  none: 0,
  limited: 1,
  moderate: 2,
  high: 3,
};
