import { GALLERY_IDS } from '@/domain/constants';
import type { GalleryId, GalleryTimeline, TimelineItem } from '@/domain/types';

function fakeItem(galleryId: GalleryId, n: number): TimelineItem {
  return {
    id: `${galleryId}-item-${n}`,
    galleryId,
    period: n <= 3 ? 'past' : 'present',
    yearLabel: n <= 3 ? `${2006 + n * 5}` : '2026',
    title: `Test ${galleryId} item ${n}`,
    summary: `Summary ${galleryId} ${n}.`,
    benefit: `Benefit ${galleryId} ${n}.`,
    cost: `Cost ${galleryId} ${n}.`,
    withoutIt2046: `Test ${galleryId} without item ${n}.`,
    sourceIds: [],
    assetIds: [],
  };
}

/** A valid timeline: items `<gallery>-item-1..4`, the 4th one present. */
export function fakeTimeline(galleryId: GalleryId): GalleryTimeline {
  return {
    galleryId,
    items: [fakeItem(galleryId, 1), fakeItem(galleryId, 2), fakeItem(galleryId, 3), fakeItem(galleryId, 4)],
    original2046: `Test ${galleryId} original 2046.`,
  };
}

export function fakeTimelines(): Record<GalleryId, GalleryTimeline> {
  return Object.fromEntries(GALLERY_IDS.map((id) => [id, fakeTimeline(id)])) as Record<
    GalleryId,
    GalleryTimeline
  >;
}

/** Erases item `n` (1–4) in every gallery. */
export function eraseAll(n: number): Partial<Record<GalleryId, string>> {
  return Object.fromEntries(GALLERY_IDS.map((id) => [id, `${id}-item-${n}`]));
}
