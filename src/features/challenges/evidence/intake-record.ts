/**
 * Archive intake record (Data Detective inside the museum) — pure logic, no React.
 *
 * The Data Detective brief asks for a check on a result the app already displays, reachable
 * from that result. The Planet gallery therefore displays the Evidence Inspector's synthetic
 * renewable share as an "archive intake" record, and the record links to the inspector.
 * The displayed figure follows the visitor's latest evidence decision, computed with the
 * inspector's own functions (`calculation.ts`):
 *
 * - no decision → 71.4 % as reported, unreviewed;
 * - accepted    → 60.0 %, corrected (duplicate row removed);
 * - rejected    → 71.4 % kept, flagged for verification.
 *
 * SYNTHETIC DATA ONLY: shown apart from the sourced exhibits, the strategy and the credits
 * (PRODUCT_SPEC.md §8, TECHNICAL_SPEC.md §7).
 */
import { roomRoute } from '@/features/walkthrough/rooms/chain';
import type { EvidenceDecision, GalleryId } from '@/domain/types';
import {
  DATASET_V1,
  analyse,
  getCurrentValue,
  getLatestDecision,
  type Analysis,
} from './calculation';

/** The gallery that displays the record: the synthetic figure is about electricity. */
export const ARCHIVE_INTAKE_GALLERY: GalleryId = 'planet';

/** Fragment ID of the record on its gallery page. */
export const ARCHIVE_INTAKE_ID = 'archive-intake';

/**
 * The record inside its room, e.g. for the inspector's way back.
 * TODO(integration): the record was shown on the removed 2D Planet gallery page; place it in the
 * Planet room (or on the Data Detective page) and keep this link pointing at it.
 */
export const ARCHIVE_INTAKE_HREF = `${roomRoute('planet')}#${ARCHIVE_INTAKE_ID}`;

export type IntakeStatus = ReturnType<typeof getCurrentValue>['status'];

export interface IntakeRecord {
  /** Review status of the displayed figure. */
  status: IntakeStatus;
  /** The figure the museum displays now, in percent (one decimal). */
  displayedPercent: number;
  /** The figure as the city reported it, every row included. */
  reportedPercent: number;
  /** The figure once the flagged duplicate row is removed. */
  correctedPercent: number;
  /** The decision that sets the status, or null while unreviewed. */
  latestDecision: EvidenceDecision | null;
  /** Decisions on record: the number of rows in the inspector's audit trail. */
  decisionCount: number;
}

// The dataset is static, so its analysis is computed once (unit tests pin 71.4 → 60.0).
const DATASET_ANALYSIS = analyse(DATASET_V1);

/**
 * The record as the museum displays it, given the visitor's evidence decisions (oldest first,
 * as stored). Returns null if the dataset has no valid analysis, so a broken dataset hides
 * the record instead of showing a wrong figure.
 */
export function getIntakeRecord(
  decisions: readonly EvidenceDecision[],
  analysis: Analysis | null = DATASET_ANALYSIS,
): IntakeRecord | null {
  if (!analysis) return null;
  const { percent, status } = getCurrentValue(analysis, decisions);
  return {
    status,
    displayedPercent: percent,
    reportedPercent: analysis.original.percent,
    correctedPercent: analysis.corrected.percent,
    latestDecision: getLatestDecision(decisions) ?? null,
    decisionCount: decisions.length,
  };
}

/** One-decimal percentage, written as in the inspector (e.g. "71.4%"). */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

/**
 * Audit timestamp in UTC to the second (e.g. "2026-12-03 21:00:00"), as the inspector's
 * audit trail lists it under "Recorded (UTC)". Stored values are validated as parseable
 * dates; any offset is converted to UTC.
 */
export function formatUtcTime(recordedAt: string): string {
  return new Date(recordedAt).toISOString().slice(0, 19).replace('T', ' ');
}

/** The same timestamp with its zone, for places without a "(UTC)" heading. */
export function formatRecordedAt(recordedAt: string): string {
  return `${formatUtcTime(recordedAt)} UTC`;
}
