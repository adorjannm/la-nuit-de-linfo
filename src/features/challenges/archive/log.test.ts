import { describe, expect, it, vi } from 'vitest';
import type { CuratorEvent } from '@/domain/types';
import { createVisitorStore } from '@/state/visitor-store';
import { logAnomaly } from './log';

describe('logAnomaly', () => {
  it('waits for hydration, then logs once and tells AURA once', async () => {
    const store = createVisitorStore({ getStorage: () => null });
    const emit = vi.fn<(event: CuratorEvent) => void>();

    expect(logAnomaly('atrium-clock', { store, emit })).toBe('not-ready');
    expect(store.getState().foundAnomalies).toEqual([]);
    expect(emit).not.toHaveBeenCalled();

    await store.persist.rehydrate();
    expect(logAnomaly('atrium-clock', { store, emit })).toBe('logged');
    expect(store.getState().foundAnomalies).toEqual(['atrium-clock']);
    expect(emit).toHaveBeenCalledExactlyOnceWith({ type: 'anomaly-found', anomalyId: 'atrium-clock' });

    expect(logAnomaly('atrium-clock', { store, emit })).toBe('already');
    expect(emit).toHaveBeenCalledTimes(1);
    expect(store.getState().foundAnomalies).toEqual(['atrium-clock']);
  });
});
