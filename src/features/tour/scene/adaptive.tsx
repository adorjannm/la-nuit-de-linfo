'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import { useTourStore } from '../state/tour-store';

/** Below this for 1.5 measured seconds (two windows): one step down, kept for the session. */
const SLOW_FPS = 30;
/** At or above this for ten measured seconds: one step back up. The gap to SLOW_FPS is the hysteresis. */
const GOOD_FPS = 48;
/** The meter judges windows of this length; `data-fps` is still written about once a second. */
const WINDOW_MS = 750;
const SLOW_SECONDS = 2;
const GOOD_SECONDS = 13;
/** Shaders compile and rooms mount during the first seconds: do not judge them. */
const WARMUP_SECONDS = 4;
/** A longer gap than this is a hidden tab or a one-off stall, not a frame rate. */
const MAX_FRAME_MS = 400;

const DPR_STEPS = [1, 0.75] as const;
/** Above this the extra pixels cost integrated graphics more than they show. */
const DPR_CAP = 1.25;
const LEVEL_KEY = 'lme-tour-quality-level';

/** The DPR ladder of a device, best first. */
export function dprLadder(full: boolean): number[] {
  const device = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
  const best = full ? Math.min(Math.max(device, 1), DPR_CAP) : 1;
  return [best, ...DPR_STEPS.filter((step) => step < best)];
}

/** The step the monitor had to take earlier in this browser session: the next room starts there. */
export function rememberedLevel(): number {
  try {
    const stored = Number(window.sessionStorage.getItem(LEVEL_KEY) ?? 0);
    return Number.isFinite(stored) && stored > 0 ? Math.floor(stored) : 0;
  } catch {
    return 0;
  }
}

function rememberLevel(level: number): void {
  try {
    window.sessionStorage.setItem(LEVEL_KEY, String(level));
  } catch {
    // Private mode: the step still holds for this page.
  }
}

/**
 * Shadows are static (nothing that casts one moves), so the maps are drawn only on request:
 * when rooms mount, a gate opens or the light rig re-aims. A request covers a few frames because
 * rooms and lights settle over several.
 */
const shadowRefresh = { frames: 120 };
export function refreshShadows(frames = 60): void {
  shadowRefresh.frames = Math.max(shadowRefresh.frames, frames);
}
/** Safety net for anything that mounted late (a suspended asset): one shadow pass now and then. */
const SHADOW_SAFETY_FRAMES = 150;

export interface AdaptiveState {
  dpr: number;
  bloom: boolean;
  shadows: boolean;
  label: string;
}

/**
 * What a level means on the full tier: DPR down to 1, then bloom off, then DPR below 1, then
 * shadows off. Bloom goes before the picture gets soft: it costs more than it shows on weak GPUs.
 */
export function adaptiveState(level: number, full: boolean): AdaptiveState {
  const ladder = dprLadder(full);
  const sharp = ladder.filter((step) => step >= 1);
  const soft = ladder.filter((step) => step < 1);
  const steps: { dpr: number; bloom: boolean; shadows: boolean }[] = full
    ? [
        ...sharp.map((step) => ({ dpr: step, bloom: true, shadows: true })),
        { dpr: sharp[sharp.length - 1] ?? 1, bloom: false, shadows: true },
        ...soft.map((step) => ({ dpr: step, bloom: false, shadows: true })),
        { dpr: ladder[ladder.length - 1] ?? 1, bloom: false, shadows: false },
      ]
    : ladder.map((step) => ({ dpr: step, bloom: false, shadows: false }));
  const picked = steps[Math.min(level, steps.length - 1)] ?? { dpr: 1, bloom: false, shadows: false };
  const { dpr, bloom, shadows } = picked;
  const tier = full ? 'full' : 'lite';
  const label = level === 0 ? tier : !shadows && full ? `${tier}-no-shadows` : !bloom && full ? `${tier}-no-bloom` : `${tier}-dpr-${dpr}`;
  return { dpr, bloom, shadows, label };
}

export const maxAdaptiveLevel = (full: boolean) => dprLadder(full).length - 1 + (full ? 2 : 0);

interface AdaptiveQualityProps {
  level: number;
  maxLevel: number;
  onLevel: (level: number) => void;
}

/**
 * Measures the frame rate once a second, writes it on the stage root as `data-fps`, and asks for a
 * lower or higher quality level. A level it had to leave twice is never tried again, so it settles.
 * Also lifts the loading veil: the scene is `ready` once a frame has really been drawn.
 */
export function AdaptiveQuality({ level, maxLevel, onLevel }: AdaptiveQualityProps) {
  const canvas = useThree((state) => state.gl.domElement);
  const meter = useRef({
    last: 0,
    frames: 0,
    elapsed: 0,
    warmup: WARMUP_SECONDS,
    slow: 0,
    good: 0,
    drawn: 0,
    /** The best (lowest) level still worth trying: a level left for being slow is not retried. */
    floor: level,
    raisedFrom: -1,
    calls: 0,
    triangles: 0,
    shown: 0,
    sinceShadow: 0,
    claimed: false,
  });

  useFrame(({ gl }) => {
    const state = meter.current;
    const now = performance.now();

    // Count the whole frame (shadow passes, scene, post-processing) and draw shadows on request only.
    if (!state.claimed) {
      state.claimed = true;
      gl.info.autoReset = false;
      gl.shadowMap.autoUpdate = false;
      gl.shadowMap.needsUpdate = true;
    }

    // This runs before the frame is drawn: the counters hold the whole previous frame.
    state.calls = gl.info.render.calls;
    state.triangles = gl.info.render.triangles;
    gl.info.reset();
    state.sinceShadow += 1;
    if (shadowRefresh.frames > 0 || state.sinceShadow >= SHADOW_SAFETY_FRAMES) {
      if (shadowRefresh.frames > 0) shadowRefresh.frames -= 1;
      state.sinceShadow = 0;
      gl.shadowMap.needsUpdate = true;
    }
    const gap = now - state.last;
    state.last = now;

    // The second callback means the first frame is on screen.
    if (state.drawn < 2) {
      state.drawn += 1;
      if (state.drawn === 2) useTourStore.getState().setSceneStatus('ready');
      return;
    }
    if (gap > MAX_FRAME_MS) return;

    state.frames += 1;
    state.elapsed += gap;
    if (state.elapsed < WINDOW_MS) return;

    const fps = (state.frames * 1000) / state.elapsed;
    state.frames = 0;
    state.elapsed = 0;
    if (now - state.shown >= 900) {
      state.shown = now;
      const stage = canvas.closest<HTMLElement>('[data-testid="tour-stage"]');
      if (stage) {
        stage.dataset.fps = String(Math.round(fps));
        stage.dataset.calls = String(state.calls);
        stage.dataset.tris = String(state.triangles);
      }
    }

    if (state.warmup > 0) {
      state.warmup -= 1;
      return;
    }

    if (fps < SLOW_FPS) {
      state.good = 0;
      state.slow += 1;
      if (state.slow >= SLOW_SECONDS && level < maxLevel) {
        state.slow = 0;
        // A level that was too slow once is not tried again this session: no stutter in the next room.
        state.floor = level + 1;
        state.raisedFrom = -1;
        state.warmup = 2;
        rememberLevel(level + 1);
        onLevel(level + 1);
      }
    } else {
      state.slow = 0;
      state.good = fps >= GOOD_FPS ? state.good + 1 : 0;
      if (state.good >= GOOD_SECONDS && level > state.floor) {
        state.good = 0;
        state.raisedFrom = level;
        state.warmup = 1;
        onLevel(level - 1);
      }
    }
  });

  return null;
}
