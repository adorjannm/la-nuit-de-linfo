import type { Gallery } from '@/domain/types';
import { beyondEarthGallery } from '@/content/galleries/beyond-earth';
import { essentialsGallery } from '@/content/galleries/essentials';
import { humanBodyGallery } from '@/content/galleries/human-body';
import { humanMindGallery } from '@/content/galleries/human-mind';
import { livingTogetherGallery } from '@/content/galleries/living-together';
import { planetGallery } from '@/content/galleries/planet';

/**
 * Galleries whose verified content is published on /sources/, in museum order.
 * Replace with the shared registry once `src/content/index.ts` exists.
 */
export const PUBLISHED_GALLERIES: readonly Gallery[] = [
  planetGallery,
  humanBodyGallery,
  humanMindGallery,
  beyondEarthGallery,
  livingTogetherGallery,
  essentialsGallery,
];
