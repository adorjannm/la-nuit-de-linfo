/**
 * Stable IDs and fixed rules shared by every workstream.
 * Changing anything here is a contract change: coordinate with D1 (and D7 for budget rules).
 */

/** Ordered gallery IDs. Hall of Tomorrow order follows this list. */
export const GALLERY_IDS = [
  'planet',
  'human-body',
  'human-mind',
  'beyond-earth',
  'living-together',
  'essentials',
] as const;

/** Ordered stations inside every gallery. */
export const STATIONS = ['past', 'present', 'future'] as const;

/** @deprecated Strategies left the visitor flow (docs/decision-chamber.md). Removed in a follow-up change. */
export const STRATEGY_IDS = ['a', 'b', 'c'] as const;

/** @deprecated Credits left the visitor flow (docs/decision-chamber.md). Removed in a follow-up change. */
export const INVESTMENT_TIERS = ['none', 'limited', 'moderate', 'high'] as const;

/** Decision Chamber (docs/decision-chamber.md): every gallery timeline has exactly 4 items. */
export const ITEMS_PER_GALLERY = 4;
/** The first 3 items are past (2006–2025); the last one is present (2026). */
export const PAST_ITEMS_PER_GALLERY = 3;
/** Timeline periods, in timeline order. */
export const TIMELINE_PERIODS = ['past', 'present'] as const;
/** One erased item per gallery: 4^6 = 4,096 possible futures, keyed 0–4,095. */
export const FUTURE_COMBINATIONS = ITEMS_PER_GALLERY ** 6;

export const ASSISTANCE_MODES = ['silent', 'discreet', 'guided'] as const;

export const NAVIGATION_MODES = ['immersive', 'accessible'] as const;

export const TOUR_MODES = ['free', 'guided'] as const;

/** @deprecated Shared fictional budget of the old Council. Removed in a follow-up change. */
export const BUDGET_TOTAL = 100;
/** @deprecated Allocations move in 5-credit steps. Removed in a follow-up change. */
export const BUDGET_STEP = 5;

/**
 * Minimum allocation for each tier (inclusive).
 * 0 none; 5–10 limited; 15–25 moderate; 30–100 high.
 */
export const TIER_THRESHOLDS = {
  limited: 5,
  moderate: 15,
  high: 30,
} as const;

/** localStorage key for persisted visitor input. Bump the suffix only with a migration. */
export const VISITOR_STORAGE_KEY = 'museum2046:visitor:v1';
export const VISITOR_SCHEMA_VERSION = 1;

/** Stable kebab-case ID pattern used for anomaly and evidence-decision IDs. */
export const STABLE_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const STABLE_ID_MAX_LENGTH = 64;

/** Maximum stored length of an evidence-decision rationale. */
export const EVIDENCE_REASON_MAX_LENGTH = 1000;

/** Application routes. Gallery routes are `/museum/<GalleryId>/`. */
export const ROUTES = {
  entrance: '/',
  museum: '/museum/',
  council: '/council/',
  future: '/future/',
  letter: '/future/letter/',
  /** Bug dans la matrice: the traveler's field notes (D6). */
  archive: '/archive/',
  about: '/about/',
  sources: '/sources/',
  credits: '/credits/',
  privacy: '/privacy/',
  gaia46: '/challenges/gaia-46/',
  challenges: '/challenges/',
  dataDetective: '/challenges/data-detective/',
} as const;

export function galleryRoute(galleryId: (typeof GALLERY_IDS)[number]): string {
  return `/museum/${galleryId}/`;
}
