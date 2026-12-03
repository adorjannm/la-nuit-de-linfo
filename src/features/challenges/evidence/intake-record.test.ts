import { describe, expect, it } from 'vitest';
import { galleryRoute } from '@/domain/constants';
import type { EvidenceDecision } from '@/domain/types';
import { createVisitorStore } from '@/state/visitor-store';
import { DATASET_V1, analyse, buildDecision, type Analysis, type DecisionChoice } from './calculation';
import {
  ARCHIVE_INTAKE_GALLERY,
  ARCHIVE_INTAKE_HREF,
  formatPercent,
  formatRecordedAt,
  formatUtcTime,
  getIntakeRecord,
} from './intake-record';

const analysis = analyse(DATASET_V1) as Analysis;

function decision(choice: DecisionChoice, id: string, at = '2026-12-03T21:00:00.000Z'): EvidenceDecision {
  const result = buildDecision({ id, analysis, choice, reason: `Reason ${id}`, now: new Date(at) });
  if (!result.ok) throw new Error(`unexpected invalid decision ${id}`);
  return result.decision;
}

describe('getIntakeRecord', () => {
  it('shows the reported 71.4 % as unreviewed before any decision', () => {
    expect(getIntakeRecord([])).toEqual({
      status: 'unreviewed',
      displayedPercent: 71.4,
      reportedPercent: 71.4,
      correctedPercent: 60,
      latestDecision: null,
      decisionCount: 0,
    });
  });

  it('shows the corrected 60.0 % after an accepted correction', () => {
    const accepted = decision('accepted', 'a');
    expect(getIntakeRecord([accepted])).toMatchObject({
      status: 'corrected',
      displayedPercent: 60,
      latestDecision: accepted,
      decisionCount: 1,
    });
  });

  it('keeps the reported 71.4 % but flags it after a rejected correction', () => {
    expect(getIntakeRecord([decision('rejected', 'r')])).toMatchObject({
      status: 'flagged-original',
      displayedPercent: 71.4,
      decisionCount: 1,
    });
  });

  it('follows the latest decision and counts every entry in the audit trail', () => {
    const accepted = decision('accepted', 'first', '2026-12-03T21:00:00.000Z');
    const rejected = decision('rejected', 'second', '2026-12-03T21:05:00.000Z');
    expect(getIntakeRecord([accepted, rejected])).toMatchObject({
      status: 'flagged-original',
      displayedPercent: 71.4,
      latestDecision: rejected,
      decisionCount: 2,
    });
    expect(getIntakeRecord([rejected, accepted])).toMatchObject({
      status: 'corrected',
      displayedPercent: 60,
      latestDecision: accepted,
      decisionCount: 2,
    });
  });

  it('uses the inspector analysis for every figure', () => {
    const record = getIntakeRecord([]);
    expect(record?.reportedPercent).toBe(analysis.original.percent);
    expect(record?.correctedPercent).toBe(analysis.corrected.percent);
  });

  it('hides the record rather than show a figure without a valid analysis', () => {
    expect(getIntakeRecord([decision('accepted', 'a')], null)).toBeNull();
  });

  it('reads the decisions the visitor store records', () => {
    const store = createVisitorStore({ getStorage: () => null });
    store.getState().recordEvidence(decision('accepted', 'stored'));
    expect(getIntakeRecord(store.getState().evidenceDecisions)?.status).toBe('corrected');
    store.getState().resetVisit();
    expect(getIntakeRecord(store.getState().evidenceDecisions)?.status).toBe('unreviewed');
  });
});

describe('record location and formatting', () => {
  it('points the way back at the record in The Planet', () => {
    expect(ARCHIVE_INTAKE_GALLERY).toBe('planet');
    expect(ARCHIVE_INTAKE_HREF).toBe(`${galleryRoute('planet')}#archive-intake`);
  });

  it('writes figures and timestamps the same way in the record and the audit trail', () => {
    expect(formatPercent(60)).toBe('60.0%');
    expect(formatPercent(71.4)).toBe('71.4%');
    expect(formatUtcTime('2026-12-03T21:00:00.000Z')).toBe('2026-12-03 21:00:00');
    expect(formatRecordedAt('2026-12-03T21:00:00.000Z')).toBe('2026-12-03 21:00:00 UTC');
    // Any stored date the guard accepts is shown in UTC, in both places.
    expect(formatUtcTime('2026-12-03T22:30:15+01:00')).toBe('2026-12-03 21:30:15');
    expect(formatRecordedAt('2026-12-03T22:30:15+01:00')).toBe('2026-12-03 21:30:15 UTC');
  });
});
