import { describe, expect, it } from 'vitest';
import {
  canEnterChamber,
  canEnterFuture,
  getCompletedCount,
  isGalleryComplete,
  isGalleryVisited,
} from '@/domain/completion';
import { GALLERY_IDS } from '@/domain/constants';
import {
  canAllocate,
  canAllocateAll,
  getInvestmentTier,
  getRemaining,
  getSpent,
} from '@/domain/decisions';
import { isEvidenceDecision, isGalleryId, isStableId, isValidInvestmentAmount } from '@/domain/guards';
import type { EvidenceDecision, VisitorState } from '@/domain/types';
import { createInitialVisitorState, sanitizeVisitorState } from '@/domain/visitor';

function withInvestments(amounts: Partial<Record<string, number>>): VisitorState {
  const state = createInitialVisitorState();
  for (const [id, amount] of Object.entries(amounts)) {
    if (isGalleryId(id)) state.galleries[id].investment = amount ?? 0;
  }
  return state;
}

function completeAll(state: VisitorState): VisitorState {
  for (const id of GALLERY_IDS) {
    state.galleries[id] = { visited: ['past', 'present', 'future'], strategy: 'a', investment: 0 };
  }
  return state;
}

const evidence: EvidenceDecision = {
  id: 'evidence-1',
  datasetVersion: '1',
  originalPercent: 71.4,
  correctedPercent: 60,
  decision: 'accepted',
  reason: 'Duplicated solar row removed.',
  recordedAt: '2026-12-03T20:00:00.000Z',
};

describe('initial state', () => {
  it('matches the spec defaults', () => {
    const s = createInitialVisitorState();
    expect(s.started).toBe(false);
    expect(s.tour).toBe('free');
    expect(Object.keys(s.galleries)).toEqual([...GALLERY_IDS]);
    for (const id of GALLERY_IDS) {
      expect(s.galleries[id]).toEqual({ visited: [], strategy: null, investment: 0 });
    }
    expect(s.preferences).toEqual({ assistance: 'discreet', navigation: 'immersive' });
    expect(s.foundAnomalies).toEqual([]);
    expect(s.evidenceDecisions).toEqual([]);
    expect(s.erasures).toEqual({});
    expect(s.erasuresConfirmed).toBe(false);
  });

  it('returns fresh objects each call', () => {
    const a = createInitialVisitorState();
    a.galleries.planet.visited.push('past');
    expect(createInitialVisitorState().galleries.planet.visited).toEqual([]);
  });
});

describe('investment amounts', () => {
  it.each([0, 5, 50, 95, 100])('accepts %s', (v) => expect(isValidInvestmentAmount(v)).toBe(true));
  it.each([-5, 3, 2.5, 105, NaN, Infinity, -Infinity, '10', null])('rejects %s', (v) =>
    expect(isValidInvestmentAmount(v)).toBe(false),
  );
});

describe('budget', () => {
  it('sums spent and remaining', () => {
    const s = withInvestments({ planet: 30, essentials: 25 });
    expect(getSpent(s)).toBe(55);
    expect(getRemaining(s)).toBe(45);
  });

  it('allows exactly 100 and rejects over-limit', () => {
    const s = withInvestments({ planet: 50, 'human-body': 45 });
    expect(canAllocate(s, 'human-mind', 5)).toBe(true);
    expect(canAllocate(s, 'human-mind', 10)).toBe(false);
  });

  it('allows decreasing and reallocating the same gallery', () => {
    const s = withInvestments({ planet: 100 });
    expect(canAllocate(s, 'planet', 40)).toBe(true);
    expect(canAllocate(s, 'planet', 100)).toBe(true);
    expect(canAllocate(s, 'essentials', 5)).toBe(false);
  });

  it('rejects unknown galleries and invalid amounts', () => {
    const s = createInitialVisitorState();
    expect(canAllocate(s, 'mars' as never, 5)).toBe(false);
    expect(canAllocate(s, 'planet', -5)).toBe(false);
    expect(canAllocate(s, 'planet', 7)).toBe(false);
  });

  it('validates bulk reallocation atomically', () => {
    const s = withInvestments({ planet: 60, essentials: 40 });
    expect(canAllocateAll(s, { planet: 20, 'human-body': 40 })).toBe(true);
    expect(canAllocateAll(s, { 'human-body': 5 })).toBe(false);
    expect(canAllocateAll(s, { planet: 20, mars: 5 })).toBe(false);
    expect(canAllocateAll(s, { planet: 2 })).toBe(false);
  });
});

describe('investment tiers', () => {
  it.each([
    [0, 'none'],
    [5, 'limited'],
    [10, 'limited'],
    [15, 'moderate'],
    [25, 'moderate'],
    [30, 'high'],
    [100, 'high'],
    [NaN, 'none'],
    [-5, 'none'],
  ] as const)('%s → %s', (amount, tier) => expect(getInvestmentTier(amount)).toBe(tier));
});

describe('completion', () => {
  it('counts a gallery as visited once past and present are opened; no strategy needed', () => {
    expect(isGalleryComplete({ visited: ['past'], strategy: 'b', investment: 50 })).toBe(false);
    expect(isGalleryComplete({ visited: ['past', 'present'], strategy: null, investment: 0 })).toBe(true);
    expect(isGalleryVisited({ visited: ['present', 'past'], strategy: null, investment: 0 })).toBe(true);
  });

  it('opens the chamber only after all six galleries are visited', () => {
    const s = completeAll(createInitialVisitorState());
    expect(getCompletedCount(s)).toBe(6);
    expect(canEnterChamber(s)).toBe(true);
    s.galleries.essentials.visited = ['past'];
    expect(getCompletedCount(s)).toBe(5);
    expect(canEnterChamber(s)).toBe(false);
  });

  it('opens the Hall only after six confirmed erasures', () => {
    const s = completeAll(createInitialVisitorState());
    expect(canEnterFuture(s)).toBe(false);
    s.erasures = Object.fromEntries(GALLERY_IDS.map((id) => [id, `${id}-item-1`]));
    expect(canEnterFuture(s)).toBe(false);
    s.erasuresConfirmed = true;
    expect(canEnterFuture(s)).toBe(true);
    delete s.erasures.planet;
    expect(canEnterFuture(s)).toBe(false);
  });
});

describe('guards', () => {
  it('validates stable IDs', () => {
    expect(isStableId('anomaly-1')).toBe(true);
    expect(isStableId('Anomaly')).toBe(false);
    expect(isStableId('a--b')).toBe(false);
    expect(isStableId('')).toBe(false);
    expect(isStableId('x'.repeat(65))).toBe(false);
  });

  it('validates evidence decisions', () => {
    expect(isEvidenceDecision(evidence)).toBe(true);
    expect(isEvidenceDecision({ ...evidence, reason: '   ' })).toBe(false);
    expect(isEvidenceDecision({ ...evidence, decision: 'maybe' })).toBe(false);
    expect(isEvidenceDecision({ ...evidence, correctedPercent: 120 })).toBe(false);
    expect(isEvidenceDecision({ ...evidence, recordedAt: 'yesterday' })).toBe(false);
    expect(isEvidenceDecision({ ...evidence, datasetVersion: '2' })).toBe(false);
  });
});

describe('sanitizeVisitorState (persisted input)', () => {
  it('round-trips a valid state', () => {
    const s = completeAll(createInitialVisitorState());
    s.galleries.planet.investment = 40;
    s.started = true;
    s.tour = 'guided';
    s.preferences = { assistance: 'silent', navigation: 'accessible' };
    s.foundAnomalies = ['anomaly-1'];
    s.evidenceDecisions = [evidence];
    expect(sanitizeVisitorState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it.each([null, undefined, 42, 'x', [], { schemaVersion: 2 }])('defaults for %s', (input) =>
    expect(sanitizeVisitorState(input)).toEqual(createInitialVisitorState()),
  );

  it('drops invalid fields individually and ignores unknown keys', () => {
    const out = sanitizeVisitorState({
      schemaVersion: 1,
      started: 'yes',
      tour: 'vip',
      extra: true,
      galleries: {
        planet: { visited: ['future', 'past', 'past', 'attic'], strategy: 'd', investment: 7 },
        'human-body': { visited: ['present'], strategy: 'c', investment: 20 },
        mars: { visited: ['past'], strategy: 'a', investment: 5 },
      },
      preferences: { assistance: 'loud', navigation: 'accessible' },
      foundAnomalies: ['ok-id', 'ok-id', 'Bad ID', 3],
      evidenceDecisions: [evidence, evidence, { ...evidence, id: 'evidence-2', reason: '' }],
    });
    expect(out).not.toHaveProperty('extra');
    expect(out.started).toBe(false);
    expect(out.tour).toBe('free');
    expect(out.galleries.planet).toEqual({ visited: ['past', 'future'], strategy: null, investment: 0 });
    expect(out.galleries['human-body']).toEqual({ visited: ['present'], strategy: 'c', investment: 20 });
    expect(out.galleries).not.toHaveProperty('mars');
    expect(out.preferences).toEqual({ assistance: 'discreet', navigation: 'accessible' });
    expect(out.foundAnomalies).toEqual(['ok-id']);
    expect(out.evidenceDecisions).toEqual([evidence]);
  });

  it('keeps valid erasures and drops unknown galleries or malformed IDs', () => {
    const out = sanitizeVisitorState({
      ...createInitialVisitorState(),
      erasures: { planet: 'planet-item-2', essentials: 'Bad ID', mars: 'mars-item-1', 'human-body': 7 },
      erasuresConfirmed: true,
    });
    expect(out.erasures).toEqual({ planet: 'planet-item-2' });
    expect(out.erasuresConfirmed).toBe(false);
  });

  it('keeps a confirmation only with six erasure entries', () => {
    const erasures = Object.fromEntries(GALLERY_IDS.map((id) => [id, `${id}-item-4`]));
    const out = sanitizeVisitorState({ ...createInitialVisitorState(), erasures, erasuresConfirmed: true });
    expect(out.erasures).toEqual(erasures);
    expect(out.erasuresConfirmed).toBe(true);
    expect(
      sanitizeVisitorState({ ...createInitialVisitorState(), erasures, erasuresConfirmed: 'yes' })
        .erasuresConfirmed,
    ).toBe(false);
  });

  it('loads a visit stored before the redesign with its progress and no erasures', () => {
    const before = completeAll(createInitialVisitorState()) as Partial<VisitorState>;
    delete before.erasures;
    delete before.erasuresConfirmed;
    const out = sanitizeVisitorState(JSON.parse(JSON.stringify(before)));
    expect(getCompletedCount(out)).toBe(6);
    expect(out.erasures).toEqual({});
    expect(out.erasuresConfirmed).toBe(false);
  });

  it('resets all allocations (keeps choices) when the stored total exceeds the budget', () => {
    const s = completeAll(createInitialVisitorState());
    s.galleries.planet.investment = 60;
    s.galleries.essentials.investment = 60;
    const out = sanitizeVisitorState(s);
    expect(getSpent(out)).toBe(0);
    expect(out.galleries.planet.strategy).toBe('a');
    expect(getCompletedCount(out)).toBe(6);
  });
});
