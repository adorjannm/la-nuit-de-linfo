/**
 * Pure gates (docs/decision-chamber.md). No React or Zustand imports. Owned by D7.
 *
 * - A gallery is visited once its past and present exhibits were opened. No choice is made
 *   inside galleries any more.
 * - The Decision Chamber opens when all six galleries are visited.
 * - The Hall of Tomorrow and the letter open once six valid erasures are confirmed.
 *
 * When the rooms move to four items, only `isGalleryVisited` changes.
 */
import { GALLERY_IDS } from './constants';
import { isSelectionComplete, type TimelineRegistry } from './timeline';
import type { GalleryProgress, VisitorState } from './types';
import { hasSixErasures } from './visitor';

type GalleriesState = Pick<VisitorState, 'galleries'>;
type DecisionState = Pick<VisitorState, 'galleries' | 'erasures' | 'erasuresConfirmed'>;

export function isGalleryVisited(progress: GalleryProgress): boolean {
  return progress.visited.includes('past') && progress.visited.includes('present');
}

/** Same as `isGalleryVisited`; kept for the atrium and AURA, which read "complete". */
export const isGalleryComplete = isGalleryVisited;

export function getCompletedCount(state: GalleriesState): number {
  return GALLERY_IDS.filter((id) => isGalleryVisited(state.galleries[id])).length;
}

/** The Decision Chamber accepts erasures once all six galleries are visited. */
export function canEnterChamber(state: GalleriesState): boolean {
  return getCompletedCount(state) === GALLERY_IDS.length;
}

/**
 * Hall gate from stored input only (no content): chamber open, six erasure entries, confirmed.
 * Wayfinding (atrium, AURA) uses this; the Hall itself uses `canEnterHall`, which also checks
 * that every erased item belongs to its gallery.
 */
export function canEnterFuture(state: DecisionState): boolean {
  return canEnterChamber(state) && state.erasuresConfirmed && hasSixErasures(state.erasures);
}

/** Full Hall gate: `canEnterFuture` plus every erasure naming a real item of its gallery. */
export function canEnterHall(state: DecisionState, timelines: TimelineRegistry): boolean {
  return canEnterFuture(state) && isSelectionComplete(state.erasures, timelines);
}
