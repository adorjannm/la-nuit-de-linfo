/**
 * Pure Decision Chamber and future derivation (docs/decision-chamber.md). No React or Zustand.
 * Owned by D7. The visitor erases exactly one of four items per gallery; the six erasures
 * select a deterministic 2046. Futures are derived on demand and never persisted.
 */
import {
  FUTURE_COMBINATIONS,
  GALLERY_IDS,
  ITEMS_PER_GALLERY,
  PAST_ITEMS_PER_GALLERY,
} from './constants';
import { isStableId } from './guards';
import type { ErasureSelection, GalleryId, GalleryTimeline, TimelineItem } from './types';

/** Timelines keyed by gallery. Partial while content is in progress; missing ones never validate. */
export type TimelineRegistry = Partial<Record<GalleryId, GalleryTimeline>>;

/** One gallery of the visitor's 2046. */
export interface GalleryFuture {
  galleryId: GalleryId;
  erased: TimelineItem;
  /** The erased item's authored "2046 without it" text. */
  description: string;
  /** AURA's original 2046 for the same gallery (nothing erased). */
  original: string;
}

/** One gallery of AURA's original 2046. */
export interface OriginalGalleryFuture {
  galleryId: GalleryId;
  description: string;
}

/**
 * Content checks for one timeline. Returns human-readable problems; an empty list means valid.
 * Used by registry tests so authored content cannot silently break the chamber.
 */
export function validateTimeline(timeline: GalleryTimeline, expectedGalleryId?: GalleryId): string[] {
  const problems: string[] = [];
  const label = timeline.galleryId;
  if (expectedGalleryId !== undefined && timeline.galleryId !== expectedGalleryId) {
    problems.push(`${label}: registered under ${expectedGalleryId}`);
  }
  if (timeline.items.length !== ITEMS_PER_GALLERY) {
    problems.push(`${label}: expected ${ITEMS_PER_GALLERY} items, found ${timeline.items.length}`);
  }
  const seen = new Set<string>();
  timeline.items.forEach((item, index) => {
    const expectedPeriod = index < PAST_ITEMS_PER_GALLERY ? 'past' : 'present';
    if (!isStableId(item.id)) problems.push(`${label}: item ${index + 1} has an invalid ID`);
    if (seen.has(item.id)) problems.push(`${label}: duplicate item ID ${item.id}`);
    seen.add(item.id);
    if (item.galleryId !== timeline.galleryId) {
      problems.push(`${label}: item ${item.id} belongs to ${item.galleryId}`);
    }
    if (item.period !== expectedPeriod) {
      problems.push(`${label}: item ${index + 1} must be ${expectedPeriod}`);
    }
    for (const field of ['yearLabel', 'title', 'summary', 'benefit', 'cost', 'withoutIt2046'] as const) {
      if (item[field].trim().length === 0) problems.push(`${label}: item ${item.id} has no ${field}`);
    }
  });
  if (timeline.original2046.trim().length === 0) problems.push(`${label}: missing original2046`);
  return problems;
}

/** The item with this ID in this gallery's timeline, or null (unknown or foreign IDs). */
export function findItem(timeline: GalleryTimeline | undefined, itemId: unknown): TimelineItem | null {
  if (!timeline || typeof itemId !== 'string') return null;
  return timeline.items.find((item) => item.id === itemId) ?? null;
}

export function isItemOfGallery(timeline: GalleryTimeline | undefined, itemId: unknown): boolean {
  return findItem(timeline, itemId) !== null;
}

/** Erasures that name a real item of their own gallery. Anything else counts as no erasure. */
export function getValidErasures(
  selection: ErasureSelection,
  timelines: TimelineRegistry,
): Partial<Record<GalleryId, TimelineItem>> {
  const valid: Partial<Record<GalleryId, TimelineItem>> = {};
  for (const id of GALLERY_IDS) {
    const item = findItem(timelines[id], selection[id]);
    if (item) valid[id] = item;
  }
  return valid;
}

/** Number of galleries with a valid erasure (0–6). */
export function countValidErasures(selection: ErasureSelection, timelines: TimelineRegistry): number {
  return Object.keys(getValidErasures(selection, timelines)).length;
}

/** Galleries still missing a valid erasure, in `GALLERY_IDS` order. */
export function getMissingErasures(selection: ErasureSelection, timelines: TimelineRegistry): GalleryId[] {
  const valid = getValidErasures(selection, timelines);
  return GALLERY_IDS.filter((id) => !valid[id]);
}

export function isSelectionComplete(selection: ErasureSelection, timelines: TimelineRegistry): boolean {
  return getMissingErasures(selection, timelines).length === 0;
}

/**
 * Deterministic key of a complete selection: Σ index(erased item in gallery g) × 4^g, with g
 * the position in `GALLERY_IDS`. Range 0–4,095. Null while the selection is incomplete.
 */
export function getFutureKey(selection: ErasureSelection, timelines: TimelineRegistry): number | null {
  if (!isSelectionComplete(selection, timelines)) return null;
  return GALLERY_IDS.reduce((key, id, g) => {
    const index = timelines[id]!.items.findIndex((item) => item.id === selection[id]);
    return key + index * ITEMS_PER_GALLERY ** g;
  }, 0);
}

/** Inverse of `getFutureKey`: the erased item index (0–3) per gallery. Null for invalid keys. */
export function decodeFutureKey(key: number): Record<GalleryId, number> | null {
  if (!Number.isInteger(key) || key < 0 || key >= FUTURE_COMBINATIONS) return null;
  return Object.fromEntries(
    GALLERY_IDS.map((id, g) => [id, Math.floor(key / ITEMS_PER_GALLERY ** g) % ITEMS_PER_GALLERY]),
  ) as Record<GalleryId, number>;
}

/** Selection described by a key, using each gallery's item IDs. Null for invalid keys/timelines. */
export function selectionFromFutureKey(key: number, timelines: TimelineRegistry): ErasureSelection | null {
  const indexes = decodeFutureKey(key);
  if (!indexes) return null;
  const selection: ErasureSelection = {};
  for (const id of GALLERY_IDS) {
    const item = timelines[id]?.items[indexes[id]];
    if (!item) return null;
    selection[id] = item.id;
  }
  return selection;
}

/**
 * The visitor's 2046, one entry per gallery in `GALLERY_IDS` (Hall) order. Null until all six
 * erasures are valid. Same selection → equal result.
 */
export function getVisitorFuture(
  selection: ErasureSelection,
  timelines: TimelineRegistry,
): GalleryFuture[] | null {
  if (!isSelectionComplete(selection, timelines)) return null;
  const valid = getValidErasures(selection, timelines);
  return GALLERY_IDS.map((id) => {
    const erased = valid[id]!;
    return {
      galleryId: id,
      erased,
      description: erased.withoutIt2046,
      original: timelines[id]!.original2046,
    };
  });
}

/** AURA's original 2046 (nothing erased), in `GALLERY_IDS` order; galleries without a timeline are skipped. */
export function getOriginalFuture(timelines: TimelineRegistry): OriginalGalleryFuture[] {
  return GALLERY_IDS.flatMap((id) => {
    const timeline = timelines[id];
    return timeline ? [{ galleryId: id, description: timeline.original2046 }] : [];
  });
}
