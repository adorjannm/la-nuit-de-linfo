/**
 * Visitor-state factories and the validator for untrusted (persisted) input.
 * Pure; no React or Zustand imports. Stores inputs only — never derived outcomes.
 */
import { BUDGET_TOTAL, GALLERY_IDS, STATIONS, VISITOR_SCHEMA_VERSION } from './constants';
import {
  isAssistanceMode,
  isEvidenceDecision,
  isNavigationMode,
  isStableId,
  isStation,
  isStrategyId,
  isTourMode,
  isValidInvestmentAmount,
} from './guards';
import type {
  ErasureSelection,
  EvidenceDecision,
  GalleryId,
  GalleryProgress,
  VisitorState,
} from './types';

export function createInitialProgress(): GalleryProgress {
  return { visited: [], strategy: null, investment: 0 };
}

export function createInitialGalleries(): Record<GalleryId, GalleryProgress> {
  return Object.fromEntries(GALLERY_IDS.map((id) => [id, createInitialProgress()])) as Record<
    GalleryId,
    GalleryProgress
  >;
}

export function createInitialVisitorState(): VisitorState {
  return {
    schemaVersion: VISITOR_SCHEMA_VERSION,
    started: false,
    tour: 'free',
    galleries: createInitialGalleries(),
    preferences: { assistance: 'discreet', navigation: 'immersive' },
    foundAnomalies: [],
    evidenceDecisions: [],
    erasures: {},
    erasuresConfirmed: false,
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function sanitizeProgress(value: unknown): GalleryProgress {
  if (!isRecord(value)) return createInitialProgress();
  const visitedRaw = Array.isArray(value.visited) ? value.visited : [];
  return {
    // Canonical order, deduplicated, known stations only.
    visited: STATIONS.filter((station) => visitedRaw.some((v) => isStation(v) && v === station)),
    strategy: isStrategyId(value.strategy) ? value.strategy : null,
    investment: isValidInvestmentAmount(value.investment) ? value.investment : 0,
  };
}

/**
 * Keeps known gallery IDs whose value is a stable item ID. Whether the item really belongs to
 * its gallery is checked against the timelines at derive time (`@/domain/timeline`).
 */
export function sanitizeErasures(value: unknown): ErasureSelection {
  if (!isRecord(value)) return {};
  const erasures: ErasureSelection = {};
  for (const id of GALLERY_IDS) {
    const itemId = value[id];
    if (isStableId(itemId)) erasures[id] = itemId;
  }
  return erasures;
}

/** True when every gallery has an erasure entry (format only; membership is checked later). */
export function hasSixErasures(erasures: ErasureSelection): boolean {
  return GALLERY_IDS.every((id) => erasures[id] !== undefined);
}

function uniqueBy<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const k = key(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/**
 * Turns anything read from storage into a valid VisitorState.
 * Unknown keys are ignored; invalid fields fall back to safe defaults. If the stored
 * allocations exceed the budget, all allocations are reset to 0 (never redistributed).
 */
export function sanitizeVisitorState(input: unknown): VisitorState {
  const initial = createInitialVisitorState();
  if (!isRecord(input) || input.schemaVersion !== VISITOR_SCHEMA_VERSION) return initial;

  const galleriesRaw = isRecord(input.galleries) ? input.galleries : {};
  const galleries = Object.fromEntries(
    GALLERY_IDS.map((id) => [id, sanitizeProgress(galleriesRaw[id])]),
  ) as Record<GalleryId, GalleryProgress>;
  const spent = GALLERY_IDS.reduce((sum, id) => sum + galleries[id].investment, 0);
  if (spent > BUDGET_TOTAL) {
    for (const id of GALLERY_IDS) galleries[id].investment = 0;
  }

  const erasures = sanitizeErasures(input.erasures);
  // A confirmation is only meaningful with six entries; stored data is untrusted.
  const erasuresConfirmed = input.erasuresConfirmed === true && hasSixErasures(erasures);

  const prefs = isRecord(input.preferences) ? input.preferences : {};
  const anomalies = Array.isArray(input.foundAnomalies) ? input.foundAnomalies : [];
  const evidence = Array.isArray(input.evidenceDecisions) ? input.evidenceDecisions : [];

  return {
    schemaVersion: VISITOR_SCHEMA_VERSION,
    started: typeof input.started === 'boolean' ? input.started : initial.started,
    tour: isTourMode(input.tour) ? input.tour : initial.tour,
    galleries,
    preferences: {
      assistance: isAssistanceMode(prefs.assistance)
        ? prefs.assistance
        : initial.preferences.assistance,
      navigation: isNavigationMode(prefs.navigation)
        ? prefs.navigation
        : initial.preferences.navigation,
    },
    foundAnomalies: uniqueBy(anomalies.filter(isStableId), (id) => id),
    evidenceDecisions: uniqueBy(
      evidence.filter(isEvidenceDecision).map(copyEvidenceDecision),
      (d) => d.id,
    ),
    erasures,
    erasuresConfirmed,
  };
}

/** Copies only the contract fields (drops unknown keys). */
export function copyEvidenceDecision(d: EvidenceDecision): EvidenceDecision {
  return {
    id: d.id,
    datasetVersion: d.datasetVersion,
    originalPercent: d.originalPercent,
    correctedPercent: d.correctedPercent,
    decision: d.decision,
    reason: d.reason.trim(),
    recordedAt: d.recordedAt,
  };
}

/** Picks the persisted VisitorState fields out of a larger object (e.g. the store). */
export function pickVisitorState(state: VisitorState): VisitorState {
  return {
    schemaVersion: state.schemaVersion,
    started: state.started,
    tour: state.tour,
    galleries: state.galleries,
    preferences: state.preferences,
    foundAnomalies: state.foundAnomalies,
    evidenceDecisions: state.evidenceDecisions,
    erasures: state.erasures,
    erasuresConfirmed: state.erasuresConfirmed,
  };
}
