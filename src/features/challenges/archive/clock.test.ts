import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  backwardsTime,
  createBackwardsClock,
  formatClockTime,
  secondsOfDay,
  type VisibilitySource,
} from './clock';

/** Minimal `document` stand-in whose visibility the test can flip. */
class FakeVisibility extends EventTarget implements VisibilitySource {
  visibilityState: DocumentVisibilityState = 'visible';
  set(state: DocumentVisibilityState) {
    this.visibilityState = state;
    this.dispatchEvent(new Event('visibilitychange'));
  }
}

describe('clock helpers', () => {
  it('reads local time of day and formats it as HH:MM:SS', () => {
    expect(secondsOfDay(new Date(2026, 11, 3, 20, 46, 0))).toBe(74_760);
    expect(formatClockTime(74_760)).toBe('20:46:00');
    expect(formatClockTime(0)).toBe('00:00:00');
    expect(formatClockTime(86_399)).toBe('23:59:59');
  });

  it('runs backwards and wraps past midnight', () => {
    expect(formatClockTime(backwardsTime(74_760, 3))).toBe('20:45:57');
    expect(formatClockTime(backwardsTime(1, 3))).toBe('23:59:58');
    expect(backwardsTime(10, 86_400 * 2)).toBe(10);
  });
});

describe('createBackwardsClock', () => {
  let visibility: FakeVisibility;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 3, 20, 46, 0));
    visibility = new FakeVisibility();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a placeholder on the server and starts at the real time on the client', () => {
    const clock = createBackwardsClock({ visibility: () => visibility });
    expect(clock.getServerSnapshot()).toBeNull();
    expect(clock.getSnapshot()).toBeNull();

    const listener = vi.fn();
    const unsubscribe = clock.subscribe(listener);
    expect(clock.getSnapshot()).toBe('20:46:00');
    vi.advanceTimersByTime(3_000);
    expect(clock.getSnapshot()).toBe('20:45:57');
    expect(listener).toHaveBeenCalledTimes(4);
    unsubscribe();
  });

  it('runs no timer while the tab is hidden, then catches up', () => {
    const clock = createBackwardsClock({ visibility: () => visibility });
    const unsubscribe = clock.subscribe(() => {});
    expect(vi.getTimerCount()).toBe(1);

    visibility.set('hidden');
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(10_000);

    visibility.set('visible');
    expect(vi.getTimerCount()).toBe(1);
    expect(clock.getSnapshot()).toBe('20:45:50');
    unsubscribe();
  });

  it('stops and forgets the shown time after the last unsubscribe', () => {
    const clock = createBackwardsClock({ visibility: () => visibility });
    const first = clock.subscribe(() => {});
    const second = clock.subscribe(() => {});
    first();
    expect(vi.getTimerCount()).toBe(1);
    second();
    expect(vi.getTimerCount()).toBe(0);
    expect(clock.getSnapshot()).toBeNull();

    // A later subscriber continues the same countdown instead of restarting it.
    vi.advanceTimersByTime(5_000);
    const again = clock.subscribe(() => {});
    expect(clock.getSnapshot()).toBe('20:45:55');
    again();
  });

  it('does not start while the page is hidden and works without a document', () => {
    visibility.visibilityState = 'hidden';
    const hidden = createBackwardsClock({ visibility: () => visibility });
    const unsubscribe = hidden.subscribe(() => {});
    expect(vi.getTimerCount()).toBe(0);
    expect(hidden.getSnapshot()).toBeNull();
    unsubscribe();

    const headless = createBackwardsClock({ visibility: () => null });
    const stop = headless.subscribe(() => {});
    expect(headless.getSnapshot()).toBe('20:46:00');
    stop();
  });

  it('wraps past midnight while running', () => {
    vi.setSystemTime(new Date(2026, 11, 4, 0, 0, 1));
    const clock = createBackwardsClock({ visibility: () => visibility });
    const unsubscribe = clock.subscribe(() => {});
    vi.advanceTimersByTime(3_000);
    expect(clock.getSnapshot()).toBe('23:59:58');
    unsubscribe();
  });
});
