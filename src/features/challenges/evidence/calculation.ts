/**
 * Evidence Inspector (Data Detective challenge) — pure logic, no React.
 *
 * A synthetic city electricity dataset contains a duplicated solar row. The inspector
 * explains the renewable-share calculation, detects the duplicate, previews a corrected
 * result and lets the visitor accept or reject the correction with a rationale.
 *
 * SYNTHETIC DATA ONLY: kept separate from the museum's scientific evidence and from the
 * investment simulation (PRODUCT_SPEC.md §8, TECHNICAL_SPEC.md §7).
 */
import { EVIDENCE_REASON_MAX_LENGTH } from '@/domain/constants';
import { isEvidenceDecision } from '@/domain/guards';
import type { EvidenceDecision } from '@/domain/types';

export type EnergyCategory = 'renewable' | 'nonrenewable';

export interface EnergyRow {
  /** Stable row ID, shown to the visitor as "row N" by position. */
  id: string;
  source: string;
  category: EnergyCategory;
  mwh: number;
}

export const DATASET_VERSION = '1' as const;

/** Synthetic dataset v1: the last row repeats the solar reading. */
export const DATASET_V1: readonly EnergyRow[] = [
  { id: 'solar', source: 'Solar', category: 'renewable', mwh: 40 },
  { id: 'wind', source: 'Wind', category: 'renewable', mwh: 20 },
  { id: 'other', source: 'Other (non-renewable)', category: 'nonrenewable', mwh: 40 },
  { id: 'solar-copy', source: 'Solar', category: 'renewable', mwh: 40 },
];

export interface Totals {
  renewableMWh: number;
  totalMWh: number;
}

function isValidRow(row: EnergyRow): boolean {
  return Number.isFinite(row.mwh) && row.mwh >= 0;
}

/** Sums renewable and total energy. Returns null if any row has an invalid amount. */
export function sumTotals(rows: readonly EnergyRow[]): Totals | null {
  if (!rows.every(isValidRow)) return null;
  let renewableMWh = 0;
  let totalMWh = 0;
  for (const row of rows) {
    totalMWh += row.mwh;
    if (row.category === 'renewable') renewableMWh += row.mwh;
  }
  return { renewableMWh, totalMWh };
}

/**
 * Renewable share in percent: 100 × renewable / total.
 * Returns null for invalid inputs, a zero total, or a renewable amount above the total.
 */
export function renewableSharePercent(renewableMWh: number, totalMWh: number): number | null {
  if (!Number.isFinite(renewableMWh) || !Number.isFinite(totalMWh)) return null;
  if (renewableMWh < 0 || totalMWh <= 0 || renewableMWh > totalMWh) return null;
  return (100 * renewableMWh) / totalMWh;
}

/** Rounds to one decimal place for display and storage (e.g. 71.428… → 71.4). */
export function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
}

export interface DuplicateFinding {
  /** The row that repeats an earlier one. */
  duplicateId: string;
  /** The first row with the same source, category and amount. */
  originalId: string;
}

/** Flags rows identical (source, category, amount) to an earlier row. */
export function findDuplicates(rows: readonly EnergyRow[]): DuplicateFinding[] {
  const firstSeen = new Map<string, string>();
  const findings: DuplicateFinding[] = [];
  for (const row of rows) {
    const key = `${row.source}|${row.category}|${row.mwh}`;
    const originalId = firstSeen.get(key);
    if (originalId === undefined) firstSeen.set(key, row.id);
    else findings.push({ duplicateId: row.id, originalId });
  }
  return findings;
}

/** Returns a new array without flagged duplicate rows; the input is never modified. */
export function removeDuplicates(rows: readonly EnergyRow[]): EnergyRow[] {
  const duplicates = new Set(findDuplicates(rows).map((f) => f.duplicateId));
  return rows.filter((row) => !duplicates.has(row.id));
}

export interface Analysis {
  original: Totals & { percent: number };
  corrected: Totals & { percent: number };
  findings: DuplicateFinding[];
  /** corrected − original, in percentage points, rounded to one decimal. */
  differencePp: number;
}

/** Full before/after analysis of a dataset, or null if either calculation is invalid. */
export function analyse(rows: readonly EnergyRow[]): Analysis | null {
  const originalTotals = sumTotals(rows);
  const correctedTotals = sumTotals(removeDuplicates(rows));
  if (!originalTotals || !correctedTotals) return null;
  const originalPercent = renewableSharePercent(
    originalTotals.renewableMWh,
    originalTotals.totalMWh,
  );
  const correctedPercent = renewableSharePercent(
    correctedTotals.renewableMWh,
    correctedTotals.totalMWh,
  );
  if (originalPercent === null || correctedPercent === null) return null;
  const original = { ...originalTotals, percent: roundOne(originalPercent) };
  const corrected = { ...correctedTotals, percent: roundOne(correctedPercent) };
  return {
    original,
    corrected,
    findings: findDuplicates(rows),
    differencePp: roundOne(corrected.percent - original.percent),
  };
}

export type DecisionChoice = EvidenceDecision['decision'];

export type BuildDecisionResult =
  | { ok: true; decision: EvidenceDecision }
  | { ok: false; error: 'empty-reason' | 'reason-too-long' | 'invalid' };

/**
 * Builds an immutable audit entry. The rationale must contain non-whitespace text.
 * `id` must be a lowercase kebab-case stable ID (e.g. a UUID); `now` is injectable for tests.
 */
export function buildDecision(input: {
  id: string;
  analysis: Analysis;
  choice: DecisionChoice;
  reason: string;
  now: Date;
}): BuildDecisionResult {
  const reason = input.reason.trim();
  if (reason.length === 0) return { ok: false, error: 'empty-reason' };
  if (reason.length > EVIDENCE_REASON_MAX_LENGTH) return { ok: false, error: 'reason-too-long' };
  const decision: EvidenceDecision = {
    id: input.id,
    datasetVersion: DATASET_VERSION,
    originalPercent: input.analysis.original.percent,
    correctedPercent: input.analysis.corrected.percent,
    decision: input.choice,
    reason,
    recordedAt: input.now.toISOString(),
  };
  return isEvidenceDecision(decision) ? { ok: true, decision } : { ok: false, error: 'invalid' };
}

/**
 * The decision in force for the current dataset: the latest one recorded. Earlier entries stay
 * in the audit trail but no longer decide the figure.
 */
export function getLatestDecision(
  decisions: readonly EvidenceDecision[],
): EvidenceDecision | undefined {
  return decisions.filter((d) => d.datasetVersion === DATASET_VERSION).at(-1);
}

/** Value currently in force: the corrected one if the latest decision accepted it. */
export function getCurrentValue(
  analysis: Analysis,
  decisions: readonly EvidenceDecision[],
): { percent: number; status: 'unreviewed' | 'corrected' | 'flagged-original' } {
  const latest = getLatestDecision(decisions);
  if (!latest) return { percent: analysis.original.percent, status: 'unreviewed' };
  return latest.decision === 'accepted'
    ? { percent: analysis.corrected.percent, status: 'corrected' }
    : { percent: analysis.original.percent, status: 'flagged-original' };
}

/** Lowercase kebab-case audit ID. Uses a UUID when available. */
export function createDecisionId(): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  if (uuid) return uuid.toLowerCase();
  return `evidence-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
