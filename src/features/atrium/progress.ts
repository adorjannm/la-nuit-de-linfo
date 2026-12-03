/** Pure wayfinding helpers for the atrium (D2). No React or store imports. */
import { GALLERY_IDS } from '@/domain/constants';
import { isGalleryComplete } from '@/domain/completion';
import type { GalleryId, GalleryProgress, VisitorState } from '@/domain/types';

export type GalleryStatus = 'not-started' | 'in-progress' | 'complete';

export function getGalleryStatus(progress: GalleryProgress): GalleryStatus {
  if (isGalleryComplete(progress)) return 'complete';
  if (progress.visited.length > 0 || progress.strategy !== null) return 'in-progress';
  return 'not-started';
}

export const GALLERY_STATUS_LABEL: Record<GalleryStatus, string> = {
  'not-started': 'Not visited',
  'in-progress': 'In progress',
  complete: 'Complete',
};

/**
 * Guided tour suggestion: the first gallery in museum order that is in progress, otherwise
 * the first one not yet complete. Null when all six are complete.
 */
export function getNextTourGallery(state: Pick<VisitorState, 'galleries'>): GalleryId | null {
  const incomplete = GALLERY_IDS.filter((id) => !isGalleryComplete(state.galleries[id]));
  return (
    incomplete.find((id) => getGalleryStatus(state.galleries[id]) === 'in-progress') ??
    incomplete[0] ??
    null
  );
}
