import type { SensorReading } from '@/domain/types';
import {
  HISTORY_LIMIT,
  SIMULATION_START,
  TEMPERATURE_THRESHOLD_C,
  alertStartedAt,
  appendReading,
  createRng,
  initialReading,
  isAboveThreshold,
  nextReading,
  nextTimestamp,
  thresholdChange,
  type SensorMode,
  type ThresholdChange,
} from '@/features/challenges/gaia/simulation';

/*
 * The GAIA-46 air lab in the Earth Observatory: a small, pure state machine over the existing
 * GAIA-46 simulation (features/challenges/gaia/simulation.ts), so the Planet installation and
 * the 3D console stay thin and testable. Everything it produces is SIMULATED data from a
 * fictional device; nothing is read from a real sensor.
 */

export const LAB_SEED = 46;
/** Readings shown on the compact lab trace: 24 readings, six simulated hours. */
export const LAB_HISTORY = 24;

export interface LabState {
  mode: SensorMode;
  history: SensorReading[];
  /** The threshold crossing caused by the latest reading, if any, for a polite announcement. */
  change: ThresholdChange;
  /** Internal seeded generator position, so the run is reproducible from the seed. */
  draws: number;
}

export function createLab(mode: SensorMode = 'normal'): LabState {
  return { mode, history: [initialReading(SIMULATION_START, mode)], change: null, draws: 0 };
}

/** The generator for a lab, advanced past the draws it has already made. */
function rngAt(draws: number) {
  const rng = createRng(LAB_SEED);
  for (let i = 0; i < draws; i++) rng();
  return rng;
}

/** Each reading draws three numbers: temperature, humidity and PM2.5. */
const DRAWS_PER_READING = 3;

/** One new reading at the next simulated quarter-hour. */
export function tickLab(lab: LabState, limit = Math.min(LAB_HISTORY, HISTORY_LIMIT)): LabState {
  const previous = lab.history[lab.history.length - 1];
  const reading = nextReading(previous, lab.mode, rngAt(lab.draws), nextTimestamp(previous));
  return {
    ...lab,
    history: appendReading(lab.history, reading, limit),
    change: thresholdChange(previous, reading),
    draws: lab.draws + DRAWS_PER_READING,
  };
}

/** Switches the simulated weather; the next readings follow the new mode. */
export function setLabMode(lab: LabState, mode: SensorMode): LabState {
  return lab.mode === mode ? lab : { ...lab, mode, change: null };
}

/** Back to the first normal reading of the simulated day. */
export function resetLab(): LabState {
  return createLab('normal');
}

export function latestReading(lab: LabState): SensorReading {
  return lab.history[lab.history.length - 1];
}

export function labAlert(lab: LabState): boolean {
  return isAboveThreshold(latestReading(lab));
}

export function labAlertSince(lab: LabState): number | null {
  return alertStartedAt(lab.history);
}

export { TEMPERATURE_THRESHOLD_C };
