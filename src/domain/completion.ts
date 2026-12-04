/**
 * Pure completion rules (TECHNICAL_SPEC.md §5). No React or Zustand imports.
 * Completion = all three stations opened + a submitted strategy. Investment may be 0.
 */
import { GALLERY_IDS, STATIONS } from './constants';
import type { GalleryProgress, VisitorState } from './types';

export function isGalleryComplete(progress: GalleryProgress): boolean {
  return progress.strategy !== null && STATIONS.every((station) => progress.visited.includes(station));
}

export function getCompletedCount(state: Pick<VisitorState, 'galleries'>): number {
  return GALLERY_IDS.filter((id) => isGalleryComplete(state.galleries[id])).length;
}

/** The Hall of Tomorrow and letter unlock only when all six galleries are complete. */
export function canEnterFuture(state: Pick<VisitorState, 'galleries'>): boolean {
  return getCompletedCount(state) === GALLERY_IDS.length;
}
