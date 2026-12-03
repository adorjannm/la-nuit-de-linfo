import type { Gallery } from '@/domain/types';
import { planetGallery } from '@/content/galleries/planet';

/**
 * Galleries whose verified content is published on /sources/.
 * Add each gallery here when its content file is merged (D5: Essentials; D6: the other four).
 * Replace with the shared registry once `src/content/index.ts` exists.
 */
export const PUBLISHED_GALLERIES: readonly Gallery[] = [planetGallery];
