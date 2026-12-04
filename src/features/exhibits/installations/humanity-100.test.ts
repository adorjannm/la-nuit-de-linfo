import { afterEach, describe, expect, it, vi } from 'vitest';
import { societyIndicators } from '@/content/indicators/society';
import {
  FIGURE_COUNT,
  describeChange,
  describeObservation,
  figureCell,
  formatPercent,
  getHumanity100Selection,
  installationSummary,
  litFigures,
  setHumanity100Selection,
  subscribeHumanity100,
} from './humanity-100';

describe('litFigures', () => {
  it('rounds a percentage to whole figures out of 100', () => {
    expect(litFigures(73.6)).toBe(74);
    expect(litFigures(46.1)).toBe(46);
    expect(litFigures(2.9)).toBe(3);
    expect(litFigures(0)).toBe(0);
    expect(litFigures(100)).toBe(FIGURE_COUNT);
  });

  it('clamps out-of-range and non-finite input', () => {
    expect(litFigures(-5)).toBe(0);
    expect(litFigures(140)).toBe(100);
    expect(litFigures(Number.NaN)).toBe(0);
    expect(litFigures(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('text alternatives', () => {
  it('formats published percentages without inventing precision', () => {
    expect(formatPercent(73.6)).toBe('73.6%');
    expect(formatPercent(4)).toBe('4%');
  });

  it('states year, count, group and the published value', () => {
    expect(describeObservation(societyIndicators.connectivity, 'historical')).toBe(
      'In 2006, about 17 of every 100 people used the internet (17.2%).',
    );
    expect(describeObservation(societyIndicators.mobility, 'latest')).toBe(
      'In 2024, about 4 of every 100 people lived outside their country of birth (3.7%).',
    );
  });

  it('describes both years, oldest first', () => {
    const text = describeChange(societyIndicators.education);
    expect(text.indexOf('2006')).toBeLessThan(text.indexOf('2024'));
  });

  it('summarises every indicator for the installation description', () => {
    const summary = installationSummary();
    for (const label of ['Connectivity', 'Employment', 'Education', 'Mobility']) expect(summary).toContain(`${label}:`);
  });
});

describe('figureCell', () => {
  it('lays 100 figures on a centred 10 × 10 grid', () => {
    const cells = Array.from({ length: FIGURE_COUNT }, (_, index) => figureCell(index, 0.5));
    expect(new Set(cells.map((cell) => cell.join(','))).size).toBe(FIGURE_COUNT);
    expect(figureCell(0, 0.5)).toEqual([-2.25, 2.25]);
    expect(figureCell(99, 0.5)).toEqual([2.25, -2.25]);
  });
});

describe('selection store', () => {
  afterEach(() => setHumanity100Selection({ indicator: 'connectivity', observation: 'latest' }));

  it('merges updates and notifies subscribers once per change', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeHumanity100(listener);
    setHumanity100Selection({ indicator: 'employment' });
    setHumanity100Selection({ indicator: 'employment' });
    setHumanity100Selection({ observation: 'historical' });
    expect(getHumanity100Selection()).toEqual({ indicator: 'employment', observation: 'historical' });
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    setHumanity100Selection({ indicator: 'education' });
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
