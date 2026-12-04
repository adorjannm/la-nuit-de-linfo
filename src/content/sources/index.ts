import type { Source } from '@/domain/types';
import { cultureSources } from './culture';
import { essentialsSources } from './essentials';
import { healthSources } from './health';
import { planetSources } from './planet';
import { societySources } from './society';

/** All sources keyed by ID. Each gallery owner adds one import + spread line. */
export const sources: Record<string, Source> = Object.fromEntries(
  [...planetSources, ...essentialsSources, ...societySources, ...healthSources, ...cultureSources].map((source) => [
    source.id,
    source,
  ]),
);
