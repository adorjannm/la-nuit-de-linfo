/**
 * The atrium's archive clock (Bug dans la matrice fault #2). It starts at the visitor's real local
 * time and counts backwards. Pure time helpers plus a tiny external store for
 * `useSyncExternalStore`:
 * - the server snapshot is `null`, so the static HTML shows `--:--:--` and hydration matches;
 * - one interval runs only while something subscribes and the tab is visible;
 * - `Date.now()` is read only inside `tick()`, never during render.
 */

export const SECONDS_PER_DAY = 86_400;
/** How often the store re-reads the time; listeners hear only when the shown second changes. */
export const CLOCK_TICK_MS = 250;

/** Seconds since local midnight. */
export function secondsOfDay(date: Date): number {
  return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
}

/**
 * Time of day shown `elapsedSeconds` after a backwards clock started at `startSeconds`.
 * Wraps past midnight: one second before 00:00:00 is 23:59:59.
 */
export function backwardsTime(startSeconds: number, elapsedSeconds: number): number {
  return (((startSeconds - elapsedSeconds) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
}

/** 24-hour `HH:MM:SS` for a number of seconds since midnight. */
export function formatClockTime(seconds: number): string {
  const total = ((Math.floor(seconds) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

/** Page visibility source: `document` in the browser, a stand-in in tests. */
export interface VisibilitySource {
  readonly visibilityState: DocumentVisibilityState;
  addEventListener(type: 'visibilitychange', listener: () => void): void;
  removeEventListener(type: 'visibilitychange', listener: () => void): void;
}

/** Everything the clock reads from the outside world; tests replace parts of it. */
export interface ClockEnvironment {
  now(): number;
  setInterval(callback: () => void, ms: number): ReturnType<typeof setInterval>;
  clearInterval(handle: ReturnType<typeof setInterval>): void;
  /** Resolved on first subscribe, never at module evaluation (prerender has no document). */
  visibility(): VisibilitySource | null;
}

const browserEnvironment: ClockEnvironment = {
  now: () => Date.now(),
  setInterval: (callback, ms) => setInterval(callback, ms),
  clearInterval: (handle) => clearInterval(handle),
  visibility: () => (typeof document === 'undefined' ? null : document),
};

export interface BackwardsClock {
  subscribe(listener: () => void): () => void;
  /** Cached `HH:MM:SS`, or `null` while nothing subscribes. */
  getSnapshot(): string | null;
  /** Always `null`: the static export renders a placeholder. */
  getServerSnapshot(): string | null;
}

/**
 * External store for a clock that runs backwards from the first time it was read. The start
 * point is kept for the page's lifetime, so leaving the atrium and coming back continues the
 * same countdown; a reload starts again from the real time.
 */
export function createBackwardsClock(environment: Partial<ClockEnvironment> = {}): BackwardsClock {
  const env: ClockEnvironment = { ...browserEnvironment, ...environment };
  const listeners = new Set<() => void>();
  let origin: { at: number; seconds: number } | null = null;
  let snapshot: string | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let visibility: VisibilitySource | null = null;

  function tick() {
    const now = env.now();
    origin ??= { at: now, seconds: secondsOfDay(new Date(now)) };
    const elapsed = Math.floor((now - origin.at) / 1000);
    const next = formatClockTime(backwardsTime(origin.seconds, elapsed));
    if (next === snapshot) return;
    snapshot = next;
    for (const listener of listeners) listener();
  }

  function start() {
    if (timer !== null || visibility?.visibilityState === 'hidden') return;
    tick();
    timer = env.setInterval(tick, CLOCK_TICK_MS);
  }

  function stop() {
    if (timer === null) return;
    env.clearInterval(timer);
    timer = null;
  }

  // Hidden tabs run no timer; coming back catches up from the real elapsed time.
  function onVisibilityChange() {
    if (visibility?.visibilityState === 'hidden') stop();
    else start();
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) {
        visibility = env.visibility();
        visibility?.addEventListener('visibilitychange', onVisibilityChange);
        start();
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size > 0) return;
        stop();
        visibility?.removeEventListener('visibilitychange', onVisibilityChange);
        visibility = null;
        snapshot = null;
      };
    },
    getSnapshot: () => snapshot,
    getServerSnapshot: () => null,
  };
}

/** The app-wide archive clock. Creating it touches no browser API. */
export const archiveClock = createBackwardsClock();
