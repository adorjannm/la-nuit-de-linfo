import type { Source } from '@/domain/types';
import { essentialsSources } from './essentials';
import { planetSources } from './planet';

/** All sources keyed by ID. Each gallery owner adds one import + spread line. */
export const sources: Record<string, Source> = Object.fromEntries(
  [...planetSources, ...essentialsSources].map((source) => [source.id, source]),
);
