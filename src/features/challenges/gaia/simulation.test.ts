import { describe, expect, it } from 'vitest';
import type { SensorReading } from '@/domain/types';
import {
  BANDS,
  HISTORY_LIMIT,
  READINGS_PER_DAY,
  READING_STEP_MS,
  SIMULATION_START,
  TEMPERATURE_THRESHOLD_C,
  TICK_MS,
  alertStartedAt,
  appendReading,
  createRng,
  expectedHumidity,
  expectedPm25,
  expectedTemperature,
  formatSimulatedTime,
  hourOfDay,
  initialReading,
  isAboveThreshold,
  nextReading,
  nextTimestamp,
  thresholdChange,
  type SensorMode,
} from './simulation';

const HOUR_MS = 3_600_000;
/** Simulated timestamp of the i-th reading after the 06:00 start. */
const at = (i: number) => SIMULATION_START + i * READING_STEP_MS;

function run(mode: SensorMode, steps: number, seed = 46, start = initialReading(SIMULATION_START)) {
  const rng = createRng(seed);
  const out: SensorReading[] = [];
  let r = start;
  for (let i = 1; i <= steps; i++) {
    r = nextReading(r, mode, rng, r.timestamp + READING_STEP_MS);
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

const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

/** Mean of one quantity over the readings whose simulated hour is in [from, to). */
function meanBetween(readings: SensorReading[], from: number, to: number, pick: (r: SensorReading) => number) {
  return mean(readings.filter((r) => hourOfDay(r.timestamp) >= from && hourOfDay(r.timestamp) < to).map(pick));
}

function correlation(a: number[], b: number[]) {
  const ma = mean(a);
  const mb = mean(b);
  let cov = 0;
  let va = 0;
  let vb = 0;
  for (let i = 0; i < a.length; i++) {
    cov += (a[i] - ma) * (b[i] - mb);
    va += (a[i] - ma) ** 2;
    vb += (b[i] - mb) ** 2;
  }
  return cov / Math.sqrt(va * vb);
}

const largestStep = (readings: SensorReading[], pick: (r: SensorReading) => number) =>
  Math.max(...readings.slice(1).map((r, i) => Math.abs(pick(r) - pick(readings[i]))));

describe('GAIA-46 simulated sensor', () => {
  it('is deterministic for a given seed', () => {
    expect(run('normal', 50, 7)).toEqual(run('normal', 50, 7));
    expect(run('normal', 50, 7)).not.toEqual(run('normal', 50, 8));
  });

  it('keeps every normal reading within plausible bounds', () => {
    for (const seed of [1, 2, 46, 2046]) expectWithin(run('normal', 2000, seed), 'normal');
  });

  it('keeps normal temperatures between 17 and 31 °C, so normal mode never crosses the threshold', () => {
    for (const seed of [1, 2, 46, 2046]) {
      const readings = run('normal', 2000, seed);
      expect(Math.min(...readings.map((r) => r.temperatureC))).toBeGreaterThanOrEqual(17);
      expect(Math.max(...readings.map((r) => r.temperatureC))).toBeLessThanOrEqual(31);
      expect(readings.some((r) => isAboveThreshold(r))).toBe(false);
    }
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

  it('trigger and reset act on the next reading at every simulated time of day', () => {
    const day = [initialReading(SIMULATION_START), ...run('normal', READINGS_PER_DAY - 1)];
    for (const [i, reading] of day.entries()) {
      const hot = nextReading(reading, 'heatwave', createRng(i), reading.timestamp + READING_STEP_MS);
      expect(isAboveThreshold(hot)).toBe(true);
      const back = nextReading(hot, 'normal', createRng(i), hot.timestamp + READING_STEP_MS);
      expect(isAboveThreshold(back)).toBe(false);
    }
  });

  it('rounds values to one decimal and advances the simulated clock one step per reading', () => {
    for (const [i, r] of run('normal', 20).entries()) {
      expect(r.temperatureC * 10).toBeCloseTo(Math.round(r.temperatureC * 10), 9);
      expect(r.humidityPercent * 10).toBeCloseTo(Math.round(r.humidityPercent * 10), 9);
      expect(r.pm25UgM3 * 10).toBeCloseTo(Math.round(r.pm25UgM3 * 10), 9);
      expect(r.timestamp).toBe(at(i + 1));
    }
  });
});

describe('compressed daily cycle', () => {
  it('states its time scale: 15 simulated minutes per 1.5 s reading, one day in 2 min 24 s', () => {
    expect(READING_STEP_MS).toBe(15 * 60_000);
    expect(TICK_MS).toBe(1500);
    expect(READINGS_PER_DAY).toBe(96);
    expect(READINGS_PER_DAY * TICK_MS).toBe(144_000);
    expect(HISTORY_LIMIT * READING_STEP_MS).toBe(15 * HOUR_MS);
  });

  it('starts at 06:00 and shows the simulated clock as HH:MM, wrapping at midnight', () => {
    expect(nextTimestamp()).toBe(SIMULATION_START);
    expect(nextTimestamp({ timestamp: at(3) })).toBe(at(4));
    expect(formatSimulatedTime(at(0))).toBe('06:00');
    expect(formatSimulatedTime(at(1))).toBe('06:15');
    expect(formatSimulatedTime(at(71))).toBe('23:45');
    expect(formatSimulatedTime(at(72))).toBe('00:00');
    expect(formatSimulatedTime(SIMULATION_START + 80 * 60_000)).toBe('07:20');
  });

  it('starts from the expected values for the time of day', () => {
    const first = initialReading(SIMULATION_START);
    expect(first.temperatureC).toBeCloseTo(expectedTemperature(SIMULATION_START, 'normal'), 1);
    expect(first.humidityPercent).toBeCloseTo(expectedHumidity(first.temperatureC, 'normal'), 1);
    expect(first.pm25UgM3).toBeCloseTo(expectedPm25(SIMULATION_START, 'normal'), 1);
  });

  it('is warmest mid-afternoon and coolest before dawn', () => {
    const dawn = SIMULATION_START - 3 * HOUR_MS; // 03:00
    const afternoon = SIMULATION_START + 9 * HOUR_MS; // 15:00
    expect(expectedTemperature(afternoon, 'normal')).toBeCloseTo(29, 6);
    expect(expectedTemperature(dawn, 'normal')).toBeCloseTo(19, 6);

    const tenDays = run('normal', 10 * READINGS_PER_DAY);
    const hot = meanBetween(tenDays, 14, 16, (r) => r.temperatureC);
    const cool = meanBetween(tenDays, 2, 4, (r) => r.temperatureC);
    expect(hot - cool).toBeGreaterThan(8);
  });

  it('changes gradually, without random jumps between readings', () => {
    for (const seed of [1, 46, 2046]) {
      const readings = run('normal', 2000, seed);
      expect(largestStep(readings, (r) => r.temperatureC)).toBeLessThanOrEqual(1.5);
      expect(largestStep(readings, (r) => r.humidityPercent)).toBeLessThanOrEqual(8);
      expect(largestStep(readings, (r) => r.pm25UgM3)).toBeLessThanOrEqual(6);
    }
  });

  it('moves humidity in the opposite direction to temperature', () => {
    expect(expectedHumidity(30, 'normal')).toBeLessThan(expectedHumidity(20, 'normal'));
    for (const seed of [1, 46, 2046]) {
      const readings = run('normal', 2000, seed);
      const r = correlation(
        readings.map((x) => x.temperatureC),
        readings.map((x) => x.humidityPercent),
      );
      expect(r).toBeLessThan(-0.9);
    }
    const tenDays = run('normal', 10 * READINGS_PER_DAY);
    expect(meanBetween(tenDays, 14, 16, (r) => r.humidityPercent)).toBeLessThan(
      meanBetween(tenDays, 2, 4, (r) => r.humidityPercent) - 20,
    );
  });

  it('peaks fine particles at the morning and evening rush hours', () => {
    const hour = (h: number) => SIMULATION_START + (h - 6) * HOUR_MS;
    expect(expectedPm25(hour(8), 'normal')).toBeGreaterThan(expectedPm25(hour(3), 'normal') + 15);
    expect(expectedPm25(hour(18.5), 'normal')).toBeGreaterThan(expectedPm25(hour(13), 'normal') + 10);

    const tenDays = run('normal', 10 * READINGS_PER_DAY);
    const night = meanBetween(tenDays, 2, 4, (r) => r.pm25UgM3);
    expect(meanBetween(tenDays, 7.5, 8.5, (r) => r.pm25UgM3)).toBeGreaterThan(night + 12);
    expect(meanBetween(tenDays, 18, 19, (r) => r.pm25UgM3)).toBeGreaterThan(night + 8);

    // Every simulated day, the highest reading falls in a rush-hour window.
    for (let d = 0; d < 10; d++) {
      const day = tenDays.slice(d * READINGS_PER_DAY, (d + 1) * READINGS_PER_DAY);
      const top = day.reduce((a, b) => (b.pm25UgM3 > a.pm25UgM3 ? b : a));
      const h = hourOfDay(top.timestamp);
      expect((h >= 6.5 && h <= 9.5) || (h >= 17 && h <= 20)).toBe(true);
    }
  });
});

describe('history', () => {
  it(`is capped at ${HISTORY_LIMIT} samples, keeping the newest`, () => {
    let history: SensorReading[] = [];
    for (const r of run('normal', HISTORY_LIMIT + 15)) history = appendReading(history, r);
    expect(history).toHaveLength(HISTORY_LIMIT);
    expect(history.at(-1)!.timestamp).toBe(at(HISTORY_LIMIT + 15));
    expect(history[0].timestamp).toBe(at(16));
  });

  it('does not mutate the previous history', () => {
    const before = [initialReading(at(0))];
    appendReading(before, initialReading(at(1)));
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

  it('dates the current alert from the first reading of the run above the threshold', () => {
    const reading = (i: number, temperatureC: number): SensorReading => ({
      ...initialReading(at(i)),
      temperatureC,
    });
    expect(alertStartedAt([])).toBeNull();
    expect(alertStartedAt([reading(0, 36), reading(1, 30)])).toBeNull();
    expect(alertStartedAt([reading(0, 36), reading(1, 30), reading(2, 35), reading(3, 37)])).toBe(at(2));
    expect(alertStartedAt([reading(0, 36), reading(1, 38)])).toBe(at(0));
  });
});
