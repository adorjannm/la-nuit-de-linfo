/**
 * Timelines read by the Decision Chamber, the Hall of Tomorrow and the letter: the six galleries'
 * published exhibits with their speculative 2046 texts (`museum-timelines.ts`).
 */
import type { GalleryId, GalleryTimeline } from '@/domain/types';
import { MUSEUM_TIMELINES } from './museum-timelines';

export const TIMELINES: Record<GalleryId, GalleryTimeline> = MUSEUM_TIMELINES;
