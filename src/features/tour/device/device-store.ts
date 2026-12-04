'use client';

import { create } from 'zustand';
import type { SensorReading } from '@/domain/types';
import {
  HISTORY_LIMIT,
  TICK_MS,
  appendReading,
  createRng,
  initialReading,
  isAboveThreshold,
  nextReading,
  nextTimestamp,
  thresholdChange,
  type SensorMode,
} from '@/features/challenges/gaia/simulation';

/**
 * GAIA-46's live state inside the tour. Runs the existing simulation (simulation.ts) and only
 * ticks while something is watching (the Planet room or the open panel) and the tab is visible.
 */

const SEED = 46;

export interface DeviceState {
  mode: SensorMode;
  history: SensorReading[];
  latest: SensorReading;
  breach: boolean;
  /** Last threshold crossing, for a one-shot aria-live announcement. */
  announcement: string;
  simulateBreach(): void;
  reset(): void;
  /** Registers a watcher; returns the release function. */
  watch(): () => void;
}

let rng = createRng(SEED);
let watchers = 0;
let timer: ReturnType<typeof setInterval> | null = null;

function freshHistory(): SensorReading[] {
  return [initialReading(nextTimestamp())];
}

function announce(prev: SensorReading | undefined, next: SensorReading): string | null {
  const change = thresholdChange(prev, next);
  if (change === 'alert') return `Alert: temperature ${next.temperatureC} °C is at or above the threshold.`;
  if (change === 'cleared') return `Cleared: temperature ${next.temperatureC} °C is back below the threshold.`;
  return null;
}

export const useDeviceStore = create<DeviceState>()((set, get) => {
  const advance = () => {
    const { history, mode, announcement } = get();
    const prev = history[history.length - 1];
    const reading = nextReading(prev, mode, rng, nextTimestamp(prev));
    const nextHistory = appendReading(history, reading, HISTORY_LIMIT);
    set({
      history: nextHistory,
      latest: reading,
      breach: isAboveThreshold(reading),
      announcement: announce(prev, reading) ?? announcement,
    });
  };

  const tick = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    advance();
  };

  const start = () => {
    if (timer === null) timer = setInterval(tick, TICK_MS);
  };
  const stop = () => {
    if (timer !== null) clearInterval(timer);
    timer = null;
  };

  const initial = freshHistory();
  return {
    mode: 'normal',
    history: initial,
    latest: initial[0],
    breach: false,
    announcement: '',
    simulateBreach() {
      set({ mode: 'heatwave' });
      advance();
    },
    reset() {
      rng = createRng(SEED);
      const history = freshHistory();
      set({ mode: 'normal', history, latest: history[0], breach: false, announcement: 'Reset: normal readings resumed.' });
    },
    watch() {
      watchers += 1;
      start();
      let released = false;
      return () => {
        if (released) return;
        released = true;
        watchers -= 1;
        if (watchers <= 0) {
          watchers = 0;
          stop();
        }
      };
    },
  };
});
