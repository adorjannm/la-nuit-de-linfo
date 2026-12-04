/**
 * Timelines read by the Decision Chamber, the Hall of Tomorrow and the letter.
 * Published timelines (items teammate / D5 / D6) override the labelled demo stand-ins: add each
 * gallery to `PUBLISHED_TIMELINES` as it lands. Once all six are listed, delete `demo-timelines.ts`.
 */
import { GALLERY_IDS } from '@/domain/constants';
import type { GalleryId, GalleryTimeline } from '@/domain/types';
import { DEMO_TIMELINES } from './demo-timelines';

const PUBLISHED_TIMELINES: Partial<Record<GalleryId, GalleryTimeline>> = {};

export const TIMELINES: Record<GalleryId, GalleryTimeline> = {
  ...DEMO_TIMELINES,
  ...PUBLISHED_TIMELINES,
};

/** Galleries still shown with demo items, in Hall order. */
export const DEMO_TIMELINE_IDS: readonly GalleryId[] = GALLERY_IDS.filter(
  (id) => !PUBLISHED_TIMELINES[id],
);
export const USES_DEMO_TIMELINES = DEMO_TIMELINE_IDS.length > 0;
