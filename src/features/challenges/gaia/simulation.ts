import type { SensorReading } from '@/domain/types';

/**
 * GAIA-46 — a fictional urban environment sensor (Ctrl+Alt+Lab challenge, D5).
 * Everything here is SIMULATED. It never reads or imitates real measurements.
 *
 * Model: each quantity has an expected level that follows a compressed summer day, plus a
 * seeded, bounded, mean-reverting random deviation from that level:
 * - temperature follows a daily cycle, coolest before dawn and warmest mid-afternoon;
 * - relative humidity is pulled the opposite way from the temperature just simulated;
 * - PM2.5 sits on a low background with morning and evening rush-hour peaks.
 * Readings carry timestamps on a simulated clock (epoch ms, read as UTC): every reading
 * advances it by 15 minutes. Pure functions only, so the UI stays thin and testable.
 */

/** Illustrative alert threshold for the demo. Not health guidance. */
export const TEMPERATURE_THRESHOLD_C = 35;
/** 60 readings: 90 seconds of real time, 15 simulated hours. */
export const HISTORY_LIMIT = 60;
/** Readings arrive every 1.5 s (spec: every 1–2 s, only while the page is visible). */
export const TICK_MS = 1500;

/** Each reading stands for 15 simulated minutes. */
export const SIMULATED_MINUTES_PER_READING = 15;
export const READING_STEP_MS = SIMULATED_MINUTES_PER_READING * 60_000;
/** 96 readings per simulated day, so one simulated day lasts 2 min 24 s of real time. */
export const READINGS_PER_DAY = (24 * 60) / SIMULATED_MINUTES_PER_READING;
/** The simulated clock starts at 06:00 on a fictional summer day in 2046. */
export const SIMULATION_START = Date.UTC(2046, 6, 1, 6, 0);

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export type SensorMode = 'normal' | 'heatwave';

/** Shared by every quantity: hard bounds and the shape of the random deviation. */
interface Band {
  /** Every reading is clamped to [min, max]. */
  min: number;
  max: number;
  /** Random change per reading, uniform in [-noise, +noise]. */
  noise: number;
  /** Share of the deviation from the expected level removed at each reading (mean reversion). */
  pull: number;
}

interface TemperatureBand extends Band {
  /** Daily mean and half the day–night swing, in °C. */
  mean: number;
  amplitude: number;
  /** Simulated hour of the warmest expected reading. */
  peakHour: number;
}

interface HumidityBand extends Band {
  /** Expected humidity when the temperature is at its daily mean, in %. */
  mean: number;
  /** Expected humidity drop for each °C above that mean (it rises as much below it). */
  perDegree: number;
}

/** A rush-hour bump in fine particles: centre hour, spread (hours) and height (µg/m³). */
interface Peak {
  hour: number;
  width: number;
  height: number;
}

interface ParticleBand extends Band {
  /** Expected level away from rush hours, in µg/m³. */
  background: number;
  peaks: readonly Peak[];
}

interface ModeBands {
  temperatureC: TemperatureBand;
  humidityPercent: HumidityBand;
  pm25UgM3: ParticleBand;
}

/** Morning and evening traffic: the same in both modes. */
const RUSH_HOURS: readonly Peak[] = [
  { hour: 8, width: 1, height: 18 },
  { hour: 18.5, width: 1.25, height: 12 },
];

/**
 * Plausible ranges for a temperate city street on a summer day. The exceedance test
 * ("heatwave") lifts temperature above the threshold at every hour; humidity follows the
 * temperature and particles keep their normal pattern. With these values, a normal reading
 * stays within 17–31 °C, so normal mode never reaches the 35 °C threshold.
 */
export const BANDS = {
  normal: {
    temperatureC: { min: 15, max: 33, noise: 0.4, pull: 0.2, mean: 24, amplitude: 5, peakHour: 15 },
    humidityPercent: { min: 25, max: 95, noise: 1.5, pull: 0.3, mean: 60, perDegree: 3 },
    pm25UgM3: { min: 2, max: 60, noise: 1.2, pull: 0.25, background: 8, peaks: RUSH_HOURS },
  },
  heatwave: {
    temperatureC: { min: 36, max: 41, noise: 0.4, pull: 0.2, mean: 38.5, amplitude: 2, peakHour: 15 },
    humidityPercent: { min: 15, max: 60, noise: 1.5, pull: 0.3, mean: 30, perDegree: 3 },
    pm25UgM3: { min: 2, max: 60, noise: 1.2, pull: 0.25, background: 8, peaks: RUSH_HOURS },
  },
} as const satisfies Record<SensorMode, ModeBands>;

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
const pad2 = (value: number) => String(value).padStart(2, '0');

const msOfDay = (timestamp: number) => ((timestamp % DAY_MS) + DAY_MS) % DAY_MS;

/** Simulated hour of day in [0, 24), read as UTC so every visitor sees the same clock. */
export function hourOfDay(timestamp: number): number {
  return msOfDay(timestamp) / (60 * MINUTE_MS);
}

/** Whole simulated minutes since midnight, in [0, 1440). Integer maths, so no rounding drift. */
export function minuteOfDay(timestamp: number): number {
  return Math.floor(msOfDay(timestamp) / MINUTE_MS);
}

/** Simulated time of day as `HH:MM` (24-hour). */
export function formatSimulatedTime(timestamp: number): string {
  const minutes = minuteOfDay(timestamp);
  return `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}`;
}

/** The next reading's simulated timestamp: the clock starts at 06:00 and moves 15 minutes per reading. */
export function nextTimestamp(previous?: Pick<SensorReading, 'timestamp'>): number {
  return previous ? previous.timestamp + READING_STEP_MS : SIMULATION_START;
}

/** Expected temperature at a simulated time: a daily cosine, warmest at `peakHour`. */
export function expectedTemperature(timestamp: number, mode: SensorMode): number {
  const t = BANDS[mode].temperatureC;
  return t.mean + t.amplitude * Math.cos((2 * Math.PI * (hourOfDay(timestamp) - t.peakHour)) / 24);
}

/** Expected relative humidity for a temperature: warmer air, lower relative humidity. */
export function expectedHumidity(temperatureC: number, mode: SensorMode): number {
  const b = BANDS[mode];
  return b.humidityPercent.mean - b.humidityPercent.perDegree * (temperatureC - b.temperatureC.mean);
}

/** Expected PM2.5 at a simulated time: background plus bell-shaped rush-hour peaks. */
export function expectedPm25(timestamp: number, mode: SensorMode): number {
  const p = BANDS[mode].pm25UgM3;
  const hour = hourOfDay(timestamp);
  return p.peaks.reduce<number>((level, peak) => {
    const away = Math.abs(hour - peak.hour);
    const distance = Math.min(away, 24 - away); // a peak near midnight also counts across it
    return level + peak.height * Math.exp(-(distance ** 2) / (2 * peak.width ** 2));
  }, p.background);
}

/**
 * One reading of one quantity: the new expected level plus the previous deviation, shrunk by
 * the pull, plus fresh noise, clamped to the band. The deviation is first limited to its
 * steady-state spread (noise / pull), so a reading far from its expected level (e.g. right
 * after a mode switch) rejoins the normal pattern at once.
 */
function step(previous: number, expectedBefore: number, expectedNow: number, band: Band, rng: () => number): number {
  const spread = band.noise / band.pull;
  const deviation = clamp(previous - expectedBefore, -spread, spread);
  const noise = (rng() * 2 - 1) * band.noise;
  return round1(clamp(expectedNow + deviation * (1 - band.pull) + noise, band.min, band.max));
}

/** First reading of a session: the expected values at that simulated time. */
export function initialReading(timestamp: number, mode: SensorMode = 'normal'): SensorReading {
  const temperatureC = round1(expectedTemperature(timestamp, mode));
  return {
    timestamp,
    temperatureC,
    pm25UgM3: round1(expectedPm25(timestamp, mode)),
    humidityPercent: round1(expectedHumidity(temperatureC, mode)),
  };
}

/** The next reading at `timestamp`, from the previous one, the mode and the seeded generator. */
export function nextReading(
  previous: SensorReading,
  mode: SensorMode,
  rng: () => number,
  timestamp: number,
): SensorReading {
  const b = BANDS[mode];
  const temperatureC = step(
    previous.temperatureC,
    expectedTemperature(previous.timestamp, mode),
    expectedTemperature(timestamp, mode),
    b.temperatureC,
    rng,
  );
  const humidityPercent = step(
    previous.humidityPercent,
    expectedHumidity(previous.temperatureC, mode),
    expectedHumidity(temperatureC, mode),
    b.humidityPercent,
    rng,
  );
  const pm25UgM3 = step(
    previous.pm25UgM3,
    expectedPm25(previous.timestamp, mode),
    expectedPm25(timestamp, mode),
    b.pm25UgM3,
    rng,
  );
  return { timestamp, temperatureC, pm25UgM3, humidityPercent };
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

/** True when the temperature is at or above the illustrative threshold (NaN never alerts). */
export function isAboveThreshold(
  reading: Pick<SensorReading, 'temperatureC'>,
  threshold = TEMPERATURE_THRESHOLD_C,
): boolean {
  return Number.isFinite(reading.temperatureC) && reading.temperatureC >= threshold;
}

/**
 * Simulated timestamp of the first reading in the current run of readings at or above the
 * threshold, or null when the latest reading is below it. Limited to the history kept.
 */
export function alertStartedAt(history: readonly SensorReading[]): number | null {
  let start: number | null = null;
  for (let i = history.length - 1; i >= 0 && isAboveThreshold(history[i]); i--) start = history[i].timestamp;
  return start;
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
