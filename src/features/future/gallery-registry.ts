/**
 * The gallery content the Hall of Tomorrow and the letter read from.
 * Single switch point: each gallery's reviewed content from `src/content/galleries/` (D5/D6)
 * overrides its demo stand-in. Once all six are real, drop the demo spread and set
 * `USES_DEMO_CONTENT` to false.
 */
import { planetGallery } from '@/content/galleries/planet';
import type { Gallery, GalleryId, InvestmentTier, StrategyId } from '@/domain/types';
import { DEMO_GALLERIES } from './demo-galleries';

export const HALL_GALLERIES: Partial<Record<GalleryId, Gallery>> = {
  ...DEMO_GALLERIES,
  planet: planetGallery,
};
export const USES_DEMO_CONTENT = true;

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
