import { describe, expect, it } from 'vitest';
import { EVIDENCE_REASON_MAX_LENGTH } from '@/domain/constants';
import { isEvidenceDecision } from '@/domain/guards';
import { createVisitorStore } from '@/state/visitor-store';
import {
  DATASET_V1,
  analyse,
  buildDecision,
  createDecisionId,
  findDuplicates,
  getCurrentValue,
  getLatestDecision,
  removeDuplicates,
  renewableSharePercent,
  roundOne,
  sumTotals,
  type Analysis,
} from './calculation';

const analysis = analyse(DATASET_V1) as Analysis;
const now = new Date('2026-12-03T21:00:00.000Z');

describe('renewableSharePercent', () => {
  it('computes 100 × renewable / total', () => {
    expect(renewableSharePercent(60, 100)).toBe(60);
    expect(roundOne(renewableSharePercent(100, 140)!)).toBe(71.4);
  });

  it.each([
    [10, 0],
    [0, 0],
    [-1, 10],
    [11, 10],
    [Number.NaN, 10],
    [10, Number.POSITIVE_INFINITY],
  ])('guards invalid input (%s / %s)', (renewable, total) => {
    expect(renewableSharePercent(renewable, total)).toBeNull();
  });
});

describe('dataset v1', () => {
  it('detects the duplicated solar row', () => {
    expect(findDuplicates(DATASET_V1)).toEqual([{ duplicateId: 'solar-copy', originalId: 'solar' }]);
  });

  it('removes the duplicate without modifying the original data', () => {
    const before = JSON.stringify(DATASET_V1);
    expect(removeDuplicates(DATASET_V1).map((r) => r.id)).toEqual(['solar', 'wind', 'other']);
    expect(JSON.stringify(DATASET_V1)).toBe(before);
  });

  it('reproduces 71.4 % → 60.0 % (−11.4 pp)', () => {
    expect(analysis.original).toEqual({ renewableMWh: 100, totalMWh: 140, percent: 71.4 });
    expect(analysis.corrected).toEqual({ renewableMWh: 60, totalMWh: 100, percent: 60 });
    expect(analysis.differencePp).toBe(-11.4);
  });

  it('rejects invalid amounts', () => {
    expect(sumTotals([{ id: 'x', source: 'X', category: 'renewable', mwh: -5 }])).toBeNull();
    expect(analyse([])).toBeNull();
  });
});

describe('buildDecision', () => {
  const base = { id: 'test-decision-1', analysis, now };

  it('requires a non-empty rationale', () => {
    expect(buildDecision({ ...base, choice: 'accepted', reason: '   ' })).toEqual({
      ok: false,
      error: 'empty-reason',
    });
  });

  it('rejects an over-long rationale', () => {
    const reason = 'x'.repeat(EVIDENCE_REASON_MAX_LENGTH + 1);
    expect(buildDecision({ ...base, choice: 'rejected', reason }).ok).toBe(false);
  });

  it('builds a valid audit entry with both figures and a timestamp', () => {
    const result = buildDecision({ ...base, choice: 'accepted', reason: '  Duplicate meter export  ' });
    expect(result).toEqual({
      ok: true,
      decision: {
        id: 'test-decision-1',
        datasetVersion: '1',
        originalPercent: 71.4,
        correctedPercent: 60,
        decision: 'accepted',
        reason: 'Duplicate meter export',
        recordedAt: '2026-12-03T21:00:00.000Z',
      },
    });
  });

  it('rejects IDs that are not stable kebab-case', () => {
    expect(buildDecision({ ...base, id: 'Not Valid', choice: 'accepted', reason: 'ok' }).ok).toBe(
      false,
    );
  });
});

describe('getCurrentValue', () => {
  const entry = (decision: 'accepted' | 'rejected', id: string) => {
    const r = buildDecision({ id, analysis, choice: decision, reason: 'because', now });
    if (!r.ok) throw new Error('unexpected');
    return r.decision;
  };

  it('keeps the original value until reviewed', () => {
    expect(getCurrentValue(analysis, [])).toEqual({ percent: 71.4, status: 'unreviewed' });
  });

  it('uses the corrected value after acceptance', () => {
    expect(getCurrentValue(analysis, [entry('accepted', 'a')])).toEqual({
      percent: 60,
      status: 'corrected',
    });
  });

  it('keeps the flagged original after rejection, following the latest decision', () => {
    expect(getCurrentValue(analysis, [entry('accepted', 'a'), entry('rejected', 'b')])).toEqual({
      percent: 71.4,
      status: 'flagged-original',
    });
  });

  it('getLatestDecision returns the last entry, or undefined when there is none', () => {
    const last = entry('rejected', 'b');
    expect(getLatestDecision([entry('accepted', 'a'), last])).toBe(last);
    expect(getLatestDecision([])).toBeUndefined();
  });
});

describe('integration with the visitor store', () => {
  it('createDecisionId produces IDs the store accepts', () => {
    const id = createDecisionId();
    const r = buildDecision({ id, analysis, choice: 'accepted', reason: 'Duplicate row', now });
    expect(r.ok && isEvidenceDecision(r.decision)).toBe(true);
  });

  it('records decisions append-only', () => {
    const store = createVisitorStore({ getStorage: () => null });
    for (const [id, choice] of [
      ['first', 'accepted'],
      ['second', 'rejected'],
    ] as const) {
      const r = buildDecision({ id, analysis, choice, reason: 'because', now });
      if (r.ok) store.getState().recordEvidence(r.decision);
    }
    expect(store.getState().evidenceDecisions.map((d) => d.decision)).toEqual([
      'accepted',
      'rejected',
    ]);
  });
});
