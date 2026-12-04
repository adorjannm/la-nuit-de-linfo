import type { Source } from '@/domain/types';
import { beyondEarthSources } from './beyond-earth';
import { essentialsSources } from './essentials';
import { humanBodySources } from './human-body';
import { humanMindSources } from './human-mind';
import { livingTogetherSources } from './living-together';
import { planetSources } from './planet';

/** All sources keyed by ID, in gallery order. Each gallery owner adds one import + spread line. */
export const sources: Record<string, Source> = Object.fromEntries(
  [
    ...planetSources,
    ...humanBodySources,
    ...humanMindSources,
    ...beyondEarthSources,
    ...livingTogetherSources,
    ...essentialsSources,
  ].map((source) => [source.id, source]),
);
