import type { Source } from '@/domain/types';
import { essentialsSources } from './essentials';
import { explorationSources } from './exploration';
import { healthSources } from './health';
import { planetSources } from './planet';
import { societySources } from './society';

/** All sources keyed by ID. Each gallery owner adds one import + spread line. */
export const sources: Record<string, Source> = Object.fromEntries(
  [...planetSources, ...essentialsSources, ...societySources, ...healthSources, ...explorationSources].map((source) => [source.id, source]),
);
