import { describe, expect, it } from 'vitest';
import {
  REQUEST_STEPS,
  SYNTHETIC_PAIRS,
  THRESHOLD_DEFAULT,
  THRESHOLD_MAX,
  THRESHOLD_MIN,
  clampStep,
  describeStep,
  describeThreshold,
  groupErrors,
  verdict,
} from './technology-models';

describe('Follow one AI request', () => {
  it('walks send, route, compute, cool, answer in order', () => {
    expect(REQUEST_STEPS.map((step) => step.id)).toEqual(['send', 'route', 'compute', 'cool', 'answer']);
  });

  it('clamps step indexes and announces the step', () => {
    expect(clampStep(-3)).toBe(0);
    expect(clampStep(99)).toBe(REQUEST_STEPS.length - 1);
    expect(describeStep(2)).toMatch(/^Step 3 of 5, Compute: /);
  });
});

describe('Match threshold (simulated)', () => {
  it('has the same number of genuine and impostor pairs in each group', () => {
    for (const group of ['A', 'B'] as const) {
      const pairs = SYNTHETIC_PAIRS.filter((pair) => pair.group === group);
      expect(pairs.filter((pair) => pair.genuine)).toHaveLength(4);
      expect(pairs.filter((pair) => !pair.genuine)).toHaveLength(4);
    }
    const ids = SYNTHETIC_PAIRS.map((pair) => pair.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('accepts a pair exactly at the threshold', () => {
    const pair = SYNTHETIC_PAIRS.find((entry) => entry.id === 'b4')!;
    expect(verdict(pair, 0.7)).toBe('correct-match');
    expect(verdict(pair, 0.75)).toBe('missed-match');
  });

  it('treats the groups unequally at the default threshold', () => {
    const [a, b] = groupErrors(THRESHOLD_DEFAULT);
    expect(a).toMatchObject({ group: 'A', falseMatches: 0, missedMatches: 0 });
    expect(b).toMatchObject({ group: 'B', falseMatches: 1, missedMatches: 0 });
  });

  it('trades false matches for missed matches as the threshold rises', () => {
    const low = groupErrors(THRESHOLD_MIN);
    const high = groupErrors(THRESHOLD_MAX);
    const total = (rows: typeof low, key: 'falseMatches' | 'missedMatches') => rows.reduce((sum, row) => sum + row[key], 0);
    expect(total(low, 'falseMatches')).toBeGreaterThan(total(high, 'falseMatches'));
    expect(total(low, 'missedMatches')).toBeLessThan(total(high, 'missedMatches'));
    expect(total(high, 'falseMatches')).toBe(0);
  });

  it('describes the result in one sentence, labelled as simulated', () => {
    expect(describeThreshold(0.6)).toBe(
      'Threshold 0.60. Simulated results, group A: 1 false match, 0 missed matches; group B: 2 false matches, 0 missed matches.',
    );
  });
});
