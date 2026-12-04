/** Pure sound-design maths: no Web Audio here, so everything is unit-testable. */
import type { RoomId } from '../contracts';

export const MASTER_DB = -18;
export const CROSSFADE_SECONDS = 1.5;
export const STEP_PERIOD = 0.56;
export const ERASURE_SWELL_SECONDS = 1.5;
export const THIN_BED_SECONDS = 6;
export const THIN_BED_LEVEL = 0.3;

export interface RoomSound {
  /** Root note in Hz. */
  root: number;
  /** Frequency ratios of the sine/triangle partials above the root. */
  partials: readonly number[];
  wave: 'sine' | 'triangle';
  /** Low-pass cutoff of the air (filtered noise), Hz. */
  airHz: number;
  /** Linear gain of the air bed. */
  air: number;
  /** Linear gain of each partial. */
  tone: number;
  /** Slow pulse rate in Hz (Health heartbeat), 0 = none. */
  pulseHz: number;
  /** Frequency ratio of a faint high shimmer partial, 0 = none (Technology). */
  shimmer: number;
  /** Crowd-like swelling noise level, 0 = none (Sports). */
  crowd: number;
}

const note = (semitonesFromA2: number): number => 110 * 2 ** (semitonesFromA2 / 12);

/** One bed per room; roots differ so a doorway is audible. */
export const ROOM_SOUND: Record<RoomId, RoomSound> = {
  entrance: { root: note(-5), partials: [1, 1.5006, 2.0], wave: 'sine', airHz: 380, air: 0.5, tone: 0.5, pulseHz: 0, shimmer: 0, crowd: 0 },
  planet: { root: note(2), partials: [1, 2.0, 3.0], wave: 'sine', airHz: 2400, air: 0.7, tone: 0.3, pulseHz: 0, shimmer: 0, crowd: 0 },
  society: { root: note(0), partials: [1, 1.2, 1.5], wave: 'triangle', airHz: 900, air: 0.45, tone: 0.35, pulseHz: 0, shimmer: 0, crowd: 0 },
  health: { root: note(-2), partials: [1, 1.5], wave: 'sine', airHz: 600, air: 0.35, tone: 0.5, pulseHz: 1.15, shimmer: 0, crowd: 0 },
  technology: { root: note(3), partials: [1, 1.4983, 2.0], wave: 'triangle', airHz: 1500, air: 0.3, tone: 0.3, pulseHz: 0, shimmer: 8, crowd: 0 },
  culture: { root: note(-3), partials: [1, 1.25, 1.5], wave: 'triangle', airHz: 700, air: 0.4, tone: 0.4, pulseHz: 0, shimmer: 0, crowd: 0 },
  exploration: { root: note(-9), partials: [1, 1.5, 2.0], wave: 'sine', airHz: 320, air: 0.6, tone: 0.55, pulseHz: 0, shimmer: 0, crowd: 0 },
  sports: { root: note(-1), partials: [1, 1.5], wave: 'triangle', airHz: 1100, air: 0.4, tone: 0.2, pulseHz: 0, shimmer: 0, crowd: 0.6 },
  hall: { root: note(5), partials: [1, 1.25, 1.5, 2.0], wave: 'sine', airHz: 3000, air: 0.2, tone: 0.4, pulseHz: 0, shimmer: 4, crowd: 0 },
  shop: { root: note(-4), partials: [1, 1.25, 1.5], wave: 'triangle', airHz: 520, air: 0.35, tone: 0.45, pulseHz: 0, shimmer: 0, crowd: 0 },
};

export function dbToGain(db: number): number {
  return 10 ** (db / 20);
}

/** Equal-power crossfade: gains of the outgoing and incoming bed at progress t in 0..1. */
export function crossfadeGains(t: number): { out: number; in: number } {
  const x = Math.min(1, Math.max(0, t));
  return { out: Math.cos(x * Math.PI * 0.5), in: Math.sin(x * Math.PI * 0.5) };
}

/** Pan of footstep n: alternates left and right, slightly. */
export function stepPan(index: number): number {
  return index % 2 === 0 ? -0.22 : 0.22;
}

/** Soft deterministic variation (0.9..1.1) so steps do not sound mechanical. */
export function stepVariation(index: number): number {
  return 1 + 0.1 * Math.sin(index * 12.9898);
}

/** AD envelope value (0..1) at time t seconds after onset. */
export function tapEnvelope(t: number, attack: number, decay: number): number {
  if (t < 0) return 0;
  if (t < attack) return t / attack;
  return Math.exp(-(t - attack) / Math.max(decay, 1e-4));
}

/** Gain of the reversed swell at progress 0..1: slow exponential rise, then it is cut to silence. */
export function reversedSwell(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return p >= 1 ? 0 : (Math.exp(4 * p) - 1) / (Math.exp(4) - 1);
}

/** Center frequency of the swell's band-pass: sweeps downward like a sound being drawn away. */
export function swellFrequency(progress: number): number {
  return 2400 * (1 - 0.8 * Math.min(1, Math.max(0, progress)));
}
