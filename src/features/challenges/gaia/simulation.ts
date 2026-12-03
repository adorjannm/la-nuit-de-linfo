import type { SensorReading } from '@/domain/types';

/**
 * GAIA-46 — a fictional urban environment sensor (Ctrl+Alt+Lab challenge, D5).
 * Everything here is SIMULATED: a seeded, bounded random walk. It never reads or
 * imitates real measurements. Pure functions only, so the UI stays thin and testable.
 */

/** Illustrative alert threshold for the demo. Not health guidance. */
export const TEMPERATURE_THRESHOLD_C = 35;
/** About one minute of history at the default interval. */
export const HISTORY_LIMIT = 60;
/** Readings arrive every 1.5 s (spec: every 1–2 s, only while the page is visible). */
export const TICK_MS = 1500;

export type SensorMode = 'normal' | 'heatwave';

interface Band {
  min: number;
  max: number;
  base: number;
  step: number;
}

/** Plausible ranges for a temperate city street. Heatwave only changes temperature. */
export const BANDS = {
  normal: {
    temperatureC: { min: 16, max: 31, base: 24, step: 0.6 },
    pm25UgM3: { min: 3, max: 45, base: 14, step: 2.5 },
    humidityPercent: { min: 30, max: 85, base: 55, step: 2 },
  },
  heatwave: {
    temperatureC: { min: 36, max: 41, base: 38, step: 0.5 },
    pm25UgM3: { min: 3, max: 45, base: 22, step: 2.5 },
    humidityPercent: { min: 20, max: 70, base: 35, step: 2 },
  },
} as const satisfies Record<SensorMode, Record<Exclude<keyof SensorReading, 'timestamp'>, Band>>;

/** Small seeded PRNG (mulberry32): same seed → same sequence, values in [0, 1). */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round1 = (value: number) => Math.round(value * 10) / 10;

/**
 * One step of a mean-reverting random walk, clamped to the band.
 * A value outside the band (e.g. right after a mode switch) is first pulled into it.
 */
function walk(previous: number, band: Band, rng: () => number): number {
  const start = clamp(previous, band.min, band.max);
  const pull = (band.base - start) * 0.1;
  const noise = (rng() * 2 - 1) * band.step;
  return round1(clamp(start + pull + noise, band.min, band.max));
}

/** First reading of a session: the band's base values. */
export function initialReading(timestamp: number, mode: SensorMode = 'normal'): SensorReading {
  const b = BANDS[mode];
  return {
    timestamp,
    temperatureC: b.temperatureC.base,
    pm25UgM3: b.pm25UgM3.base,
    humidityPercent: b.humidityPercent.base,
  };
}

export function nextReading(
  previous: SensorReading,
  mode: SensorMode,
  rng: () => number,
  timestamp: number,
): SensorReading {
  const b = BANDS[mode];
  return {
    timestamp,
    temperatureC: walk(previous.temperatureC, b.temperatureC, rng),
    pm25UgM3: walk(previous.pm25UgM3, b.pm25UgM3, rng),
    humidityPercent: walk(previous.humidityPercent, b.humidityPercent, rng),
  };
}

/** Appends a reading and keeps only the most recent `limit` samples. */
export function appendReading(
  history: readonly SensorReading[],
  reading: SensorReading,
  limit = HISTORY_LIMIT,
): SensorReading[] {
  const next = [...history, reading];
  return next.length > limit ? next.slice(next.length - limit) : next;
}

export function isAboveThreshold(
  reading: Pick<SensorReading, 'temperatureC'>,
  threshold = TEMPERATURE_THRESHOLD_C,
): boolean {
  return Number.isFinite(reading.temperatureC) && reading.temperatureC >= threshold;
}

export type ThresholdChange = 'alert' | 'cleared' | null;

/**
 * Detects a threshold crossing between two readings, so the UI announces the status
 * only when it changes, never on every tick.
 */
export function thresholdChange(
  previous: Pick<SensorReading, 'temperatureC'> | undefined,
  current: Pick<SensorReading, 'temperatureC'>,
): ThresholdChange {
  const was = previous ? isAboveThreshold(previous) : false;
  const now = isAboveThreshold(current);
  if (!was && now) return 'alert';
  if (was && !now) return 'cleared';
  return null;
}
