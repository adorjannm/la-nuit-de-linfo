/** Runtime guards for untrusted input (UI events, URLs, persisted storage). Pure; no React. */
import {
  ASSISTANCE_MODES,
  BUDGET_STEP,
  BUDGET_TOTAL,
  EVIDENCE_REASON_MAX_LENGTH,
  GALLERY_IDS,
  NAVIGATION_MODES,
  STABLE_ID_MAX_LENGTH,
  STABLE_ID_PATTERN,
  STATIONS,
  STRATEGY_IDS,
  TOUR_MODES,
} from './constants';
import type {
  AssistanceMode,
  EvidenceDecision,
  GalleryId,
  NavigationMode,
  Station,
  StrategyId,
  TourMode,
} from './types';

function includes<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value);
}

export const isGalleryId = (value: unknown): value is GalleryId => includes(GALLERY_IDS, value);
export const isStation = (value: unknown): value is Station => includes(STATIONS, value);
export const isStrategyId = (value: unknown): value is StrategyId => includes(STRATEGY_IDS, value);
export const isAssistanceMode = (value: unknown): value is AssistanceMode =>
  includes(ASSISTANCE_MODES, value);
export const isNavigationMode = (value: unknown): value is NavigationMode =>
  includes(NAVIGATION_MODES, value);
export const isTourMode = (value: unknown): value is TourMode => includes(TOUR_MODES, value);

/** A single gallery allocation: finite integer, 0–100, multiple of 5. */
export function isValidInvestmentAmount(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= BUDGET_TOTAL &&
    value % BUDGET_STEP === 0
  );
}

/** Lowercase kebab-case ID, e.g. anomaly or evidence-decision IDs. */
export function isStableId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= STABLE_ID_MAX_LENGTH &&
    STABLE_ID_PATTERN.test(value)
  );
}

function isPercent(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
}

/** Validates an evidence audit entry. The reason must contain non-whitespace text. */
export function isEvidenceDecision(value: unknown): value is EvidenceDecision {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    isStableId(v.id) &&
    v.datasetVersion === '1' &&
    isPercent(v.originalPercent) &&
    isPercent(v.correctedPercent) &&
    (v.decision === 'accepted' || v.decision === 'rejected') &&
    typeof v.reason === 'string' &&
    v.reason.trim().length > 0 &&
    v.reason.length <= EVIDENCE_REASON_MAX_LENGTH &&
    typeof v.recordedAt === 'string' &&
    !Number.isNaN(Date.parse(v.recordedAt))
  );
}
