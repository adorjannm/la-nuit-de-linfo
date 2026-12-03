import { describe, expect, it } from 'vitest';
import type { SensorReading } from '@/domain/types';
import {
  BANDS,
  HISTORY_LIMIT,
  TEMPERATURE_THRESHOLD_C,
  appendReading,
  createRng,
  initialReading,
  isAboveThreshold,
  nextReading,
  thresholdChange,
  type SensorMode,
} from './simulation';

function run(mode: SensorMode, steps: number, seed = 46, start = initialReading(0)) {
  const rng = createRng(seed);
  const out: SensorReading[] = [];
  let r = start;
  for (let i = 1; i <= steps; i++) {
    r = nextReading(r, mode, rng, i * 1500);
    out.push(r);
  }
  return out;
}

function expectWithin(readings: SensorReading[], mode: SensorMode) {
  const b = BANDS[mode];
  for (const r of readings) {
    expect(r.temperatureC).toBeGreaterThanOrEqual(b.temperatureC.min);
    expect(r.temperatureC).toBeLessThanOrEqual(b.temperatureC.max);
    expect(r.pm25UgM3).toBeGreaterThanOrEqual(b.pm25UgM3.min);
    expect(r.pm25UgM3).toBeLessThanOrEqual(b.pm25UgM3.max);
    expect(r.humidityPercent).toBeGreaterThanOrEqual(b.humidityPercent.min);
    expect(r.humidityPercent).toBeLessThanOrEqual(b.humidityPercent.max);
  }
}

describe('GAIA-46 simulated sensor', () => {
  it('is deterministic for a given seed', () => {
    expect(run('normal', 50, 7)).toEqual(run('normal', 50, 7));
    expect(run('normal', 50, 7)).not.toEqual(run('normal', 50, 8));
  });

  it('keeps every normal reading within plausible bounds', () => {
    for (const seed of [1, 2, 46, 2046]) expectWithin(run('normal', 2000, seed), 'normal');
  });

  it('never crosses the threshold in normal mode', () => {
    expect(run('normal', 2000).some((r) => isAboveThreshold(r))).toBe(false);
  });

  it('manual trigger exceeds the threshold on the very next reading', () => {
    const [first, ...rest] = run('heatwave', 200);
    expect(first.temperatureC).toBeGreaterThanOrEqual(TEMPERATURE_THRESHOLD_C);
    expectWithin([first, ...rest], 'heatwave');
    expect(rest.every((r) => isAboveThreshold(r))).toBe(true);
  });

  it('reset restores normal readings on the very next reading', () => {
    const hot = run('heatwave', 20).at(-1)!;
    const [first, ...rest] = run('normal', 200, 46, hot);
    expect(isAboveThreshold(first)).toBe(false);
    expectWithin([first, ...rest], 'normal');
  });

  it('rounds values to one decimal and keeps timestamps', () => {
    for (const r of run('normal', 20)) {
      expect(Number.isInteger(r.temperatureC * 10)).toBe(true);
      expect(r.timestamp % 1500).toBe(0);
    }
  });
});

describe('history', () => {
  it(`is capped at ${HISTORY_LIMIT} samples, keeping the newest`, () => {
    let history: SensorReading[] = [];
    for (const r of run('normal', HISTORY_LIMIT + 15)) history = appendReading(history, r);
    expect(history).toHaveLength(HISTORY_LIMIT);
    expect(history.at(-1)!.timestamp).toBe((HISTORY_LIMIT + 15) * 1500);
    expect(history[0].timestamp).toBe(16 * 1500);
  });

  it('does not mutate the previous history', () => {
    const before = [initialReading(0)];
    appendReading(before, initialReading(1));
    expect(before).toHaveLength(1);
  });
});

describe('threshold', () => {
  it('treats the threshold itself as an alert (>= 35 °C)', () => {
    expect(isAboveThreshold({ temperatureC: 34.9 })).toBe(false);
    expect(isAboveThreshold({ temperatureC: 35 })).toBe(true);
    expect(isAboveThreshold({ temperatureC: Number.NaN })).toBe(false);
  });

  it('reports only crossings, not every tick', () => {
    expect(thresholdChange(undefined, { temperatureC: 30 })).toBeNull();
    expect(thresholdChange(undefined, { temperatureC: 36 })).toBe('alert');
    expect(thresholdChange({ temperatureC: 30 }, { temperatureC: 36 })).toBe('alert');
    expect(thresholdChange({ temperatureC: 36 }, { temperatureC: 37 })).toBeNull();
    expect(thresholdChange({ temperatureC: 37 }, { temperatureC: 30 })).toBe('cleared');
    expect(thresholdChange({ temperatureC: 30 }, { temperatureC: 31 })).toBeNull();
  });
});
