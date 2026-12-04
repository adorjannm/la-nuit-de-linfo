import { describe, expect, it } from 'vitest';
import type { StateStorage } from 'zustand/middleware';
import { canEnterChamber, isGalleryVisited } from '@/domain/completion';
import { GALLERY_IDS, VISITOR_STORAGE_KEY } from '@/domain/constants';
import { getSpent } from '@/domain/decisions';
import type { EvidenceDecision } from '@/domain/types';
import { createInitialVisitorState } from '@/domain/visitor';
import { createVisitorStore } from '@/state/visitor-store';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const storage: StateStorage & { data: Map<string, string> } = {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
  return storage;
}

const throwingStorage: StateStorage = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
  removeItem: () => {
    throw new Error('SecurityError');
  },
};

async function hydratedStore(storage: StateStorage | null = memoryStorage()) {
  const store = createVisitorStore({ getStorage: () => storage });
  await store.persist.rehydrate();
  return store;
}

const stored = (storage: { data: Map<string, string> }) =>
  JSON.parse(storage.data.get(VISITOR_STORAGE_KEY) ?? 'null');

const evidence: EvidenceDecision = {
  id: 'evidence-1',
  datasetVersion: '1',
  originalPercent: 71.4,
  correctedPercent: 60,
  decision: 'rejected',
  reason: '  Needs a second source.  ',
  recordedAt: '2026-12-03T20:00:00.000Z',
};

describe('visitor store: hydration and persistence', () => {
  it('starts unhydrated with defaults and does not touch storage before hydration', () => {
    const storage = memoryStorage();
    const store = createVisitorStore({ getStorage: () => storage });
    expect(store.getState().isHydrated).toBe(false);
    store.getState().startVisit('guided');
    expect(storage.data.size).toBe(0);
  });

  it('hydrates stored input and persists only VisitorState fields', async () => {
    const saved = createInitialVisitorState();
    saved.started = true;
    saved.galleries.planet = { visited: ['past'], strategy: 'b', investment: 25 };
    const storage = memoryStorage({
      [VISITOR_STORAGE_KEY]: JSON.stringify({ state: saved, version: 1 }),
    });
    const store = await hydratedStore(storage);
    const s = store.getState();
    expect(s.isHydrated).toBe(true);
    expect(s.storageAvailable).toBe(true);
    expect(s.galleries.planet).toEqual({ visited: ['past'], strategy: 'b', investment: 25 });

    s.setNavigation('accessible');
    const persisted = stored(storage);
    expect(persisted.version).toBe(1);
    expect(persisted.state.preferences.navigation).toBe('accessible');
    expect(Object.keys(persisted.state).sort()).toEqual(Object.keys(saved).sort());
  });

  it('falls back to defaults for malformed JSON and recovers on next write', async () => {
    const storage = memoryStorage({ [VISITOR_STORAGE_KEY]: '{not json' });
    const store = await hydratedStore(storage);
    expect(store.getState().isHydrated).toBe(true);
    expect(store.getState().started).toBe(false);
    store.getState().startVisit('free');
    expect(stored(storage).state.started).toBe(true);
  });

  it('sanitizes tampered stored data', async () => {
    const storage = memoryStorage({
      [VISITOR_STORAGE_KEY]: JSON.stringify({
        version: 1,
        state: {
          ...createInitialVisitorState(),
          galleries: { planet: { visited: ['past'], strategy: 'z', investment: 500 } },
        },
      }),
    });
    const s = (await hydratedStore(storage)).getState();
    expect(s.galleries.planet).toEqual({ visited: ['past'], strategy: null, investment: 0 });
    expect(s.galleries.culture).toEqual({ visited: [], strategy: null, investment: 0 });
  });

  it('keeps working in memory when storage is unavailable', async () => {
    for (const storage of [null, throwingStorage]) {
      const store = await hydratedStore(storage);
      const s = store.getState();
      expect(s.isHydrated).toBe(true);
      expect(store.getState().storageAvailable).toBe(false);
      s.startVisit('guided');
      expect(s.setInvestment('planet', 50)).toBe(true);
      expect(store.getState().started).toBe(true);
      expect(store.getState().galleries.planet.investment).toBe(50);
    }
  });
});

describe('visitor store: actions', () => {
  it('startVisit validates the tour', async () => {
    const store = await hydratedStore();
    store.getState().startVisit('vip' as never);
    expect(store.getState().started).toBe(false);
    store.getState().startVisit('guided');
    expect(store.getState()).toMatchObject({ started: true, tour: 'guided' });
  });

  it('markVisited is idempotent, canonical and validated', async () => {
    const store = await hydratedStore();
    const { markVisited } = store.getState();
    markVisited('planet', 'future');
    markVisited('planet', 'past');
    const before = store.getState().galleries;
    markVisited('planet', 'past');
    expect(store.getState().galleries).toBe(before); // no state change, no re-render
    markVisited('mars' as never, 'past');
    markVisited('planet', 'attic' as never);
    expect(store.getState().galleries.planet.visited).toEqual(['past', 'future']);
  });

  it('markRoomEntered records past and present in one write, idempotently', async () => {
    const store = await hydratedStore();
    const { markRoomEntered } = store.getState();
    store.getState().markVisited('health', 'future');
    markRoomEntered('health');
    expect(store.getState().galleries.health.visited).toEqual(['past', 'present', 'future']);
    expect(isGalleryVisited(store.getState().galleries.health)).toBe(true);
    const before = store.getState().galleries;
    markRoomEntered('health');
    markRoomEntered('mars' as never);
    expect(store.getState().galleries).toBe(before); // no state change, no re-render
  });

  it('entering all six rooms opens the Decision Chamber', async () => {
    const store = await hydratedStore();
    for (const id of GALLERY_IDS.slice(0, 5)) store.getState().markRoomEntered(id);
    expect(canEnterChamber(store.getState())).toBe(false);
    store.getState().markRoomEntered('exploration');
    expect(canEnterChamber(store.getState())).toBe(true);
  });

  it('switching strategy keeps visits', async () => {
    const store = await hydratedStore();
    const s = store.getState();
    s.markVisited('culture', 'present');
    s.setStrategy('culture', 'a');
    s.setStrategy('culture', 'c');
    s.setStrategy('culture', 'x' as never);
    expect(store.getState().galleries.culture).toEqual({
      visited: ['present'],
      strategy: 'c',
      investment: 0,
    });
  });

  it('setInvestment enforces the budget without changing state on rejection', async () => {
    const store = await hydratedStore();
    const s = store.getState();
    expect(s.setInvestment('planet', 60)).toBe(true);
    expect(s.setInvestment('culture', 40)).toBe(true);
    expect(getSpent(store.getState())).toBe(100);
    const before = store.getState().galleries;
    for (const amount of [5, -5, 2.5, NaN, Infinity, 105]) {
      expect(store.getState().setInvestment('technology', amount)).toBe(false);
    }
    expect(store.getState().setInvestment('mars' as never, 0)).toBe(false);
    expect(store.getState().galleries).toBe(before);
    // Reduce one, then increase another.
    expect(s.setInvestment('planet', 50)).toBe(true);
    expect(s.setInvestment('technology', 10)).toBe(true);
    expect(getSpent(store.getState())).toBe(100);
  });

  it('setInvestments is atomic', async () => {
    const store = await hydratedStore();
    const s = store.getState();
    s.setInvestment('planet', 100);
    expect(s.setInvestments({ planet: 50, 'health': 55 })).toBe(false);
    expect(store.getState().galleries.planet.investment).toBe(100);
    expect(s.setInvestments({ planet: 50, 'health': 50 })).toBe(true);
    expect(store.getState().galleries['health'].investment).toBe(50);
  });

  it('preferences validate their enums', async () => {
    const store = await hydratedStore();
    store.getState().setAssistance('guided');
    store.getState().setAssistance('loud' as never);
    store.getState().setNavigation('flying' as never);
    expect(store.getState().preferences).toEqual({ assistance: 'guided', navigation: 'immersive' });
  });

  it('findAnomaly dedupes and validates IDs', async () => {
    const store = await hydratedStore();
    const s = store.getState();
    s.findAnomaly('anomaly-1');
    s.findAnomaly('anomaly-1');
    s.findAnomaly('<script>');
    expect(store.getState().foundAnomalies).toEqual(['anomaly-1']);
  });

  it('recordEvidence appends validated, trimmed copies once', async () => {
    const store = await hydratedStore();
    const s = store.getState();
    s.recordEvidence({ ...evidence, extra: 'x' } as EvidenceDecision);
    s.recordEvidence(evidence);
    s.recordEvidence({ ...evidence, id: 'evidence-2', reason: ' ' });
    expect(store.getState().evidenceDecisions).toEqual([
      { ...evidence, reason: 'Needs a second source.' },
    ]);
  });

  it('resetVisit clears visit data and keeps preferences', async () => {
    const store = await hydratedStore();
    const s = store.getState();
    s.startVisit('guided');
    s.setAssistance('silent');
    s.markVisited('planet', 'past');
    s.setStrategy('planet', 'a');
    s.setInvestment('planet', 30);
    s.findAnomaly('anomaly-1');
    s.recordEvidence(evidence);
    s.eraseItem('planet', 'planet-item-1');
    s.resetVisit();
    const after = store.getState();
    expect(after.erasures).toEqual({});
    expect(after.erasuresConfirmed).toBe(false);
    expect(after.preferences.assistance).toBe('silent');
    expect(after.started).toBe(false);
    expect(after.galleries).toEqual(createInitialVisitorState().galleries);
    expect(after.foundAnomalies).toEqual([]);
    expect(after.evidenceDecisions).toEqual([]);
  });

  it('clearAllData resets preferences and removes the stored record', async () => {
    const storage = memoryStorage();
    const store = await hydratedStore(storage);
    store.getState().setAssistance('silent');
    expect(storage.data.has(VISITOR_STORAGE_KEY)).toBe(true);
    store.getState().clearAllData();
    expect(store.getState().preferences.assistance).toBe('discreet');
    expect(storage.data.has(VISITOR_STORAGE_KEY)).toBe(false);
    expect(store.getState().isHydrated).toBe(true);
  });
});

describe('visitor store: Decision Chamber erasures', () => {
  const six = () => Object.fromEntries(GALLERY_IDS.map((id) => [id, `${id}-item-2`]));

  it('eraseItem keeps one erasure per gallery and validates input', async () => {
    const store = await hydratedStore();
    const s = store.getState();
    s.eraseItem('planet', 'planet-item-1');
    s.eraseItem('planet', 'planet-item-3');
    s.eraseItem('mars' as never, 'mars-item-1');
    s.eraseItem('culture', 'Bad ID');
    expect(store.getState().erasures).toEqual({ planet: 'planet-item-3' });
  });

  it('confirms only with six erasures, without changing state on rejection', async () => {
    const store = await hydratedStore();
    const s = store.getState();
    GALLERY_IDS.slice(0, 5).forEach((id) => s.eraseItem(id, `${id}-item-2`));
    expect(store.getState().confirmErasures()).toBe(false);
    expect(store.getState().erasuresConfirmed).toBe(false);
    store.getState().eraseItem(GALLERY_IDS[5], `${GALLERY_IDS[5]}-item-2`);
    expect(store.getState().confirmErasures()).toBe(true);
    expect(store.getState().erasuresConfirmed).toBe(true);
  });

  it('changing or restoring an erasure withdraws the confirmation', async () => {
    const store = await hydratedStore();
    for (const [id, item] of Object.entries(six())) store.getState().eraseItem(id as never, item);
    store.getState().confirmErasures();
    store.getState().eraseItem('planet', 'planet-item-4');
    expect(store.getState().erasuresConfirmed).toBe(false);
    store.getState().confirmErasures();
    store.getState().restoreItem('culture');
    expect(store.getState().erasuresConfirmed).toBe(false);
    expect(store.getState().erasures).not.toHaveProperty('culture');
  });

  it('persists erasures and the confirmation across a reload', async () => {
    const storage = memoryStorage();
    const store = await hydratedStore(storage);
    for (const [id, item] of Object.entries(six())) store.getState().eraseItem(id as never, item);
    store.getState().confirmErasures();
    expect(stored(storage).state.erasures).toEqual(six());
    const reloaded = await hydratedStore(storage);
    expect(reloaded.getState().erasures).toEqual(six());
    expect(reloaded.getState().erasuresConfirmed).toBe(true);
  });
});
