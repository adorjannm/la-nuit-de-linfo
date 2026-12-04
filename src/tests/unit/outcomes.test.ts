import { describe, expect, it } from 'vitest';
import { GALLERY_IDS, STRATEGY_IDS } from '@/domain/constants';
import {
  getAllOutcomes,
  getAlternativeFutures,
  getInvestmentPreview,
  getOutcome,
  getPreviewScenario,
} from '@/domain/decisions';
import type { GalleryProgress, InvestmentTier, StrategyId, VisitorState } from '@/domain/types';
import { createInitialVisitorState } from '@/domain/visitor';
import { fakeGalleries, fakeGallery } from '../fixtures/galleries';

const galleries = fakeGalleries();

function progress(strategy: StrategyId | null, investment = 0): GalleryProgress {
  return { visited: ['past', 'present', 'future'], strategy, investment };
}

function stateWith(choices: Partial<Record<string, [StrategyId, number]>>): VisitorState {
  const state = createInitialVisitorState();
  for (const id of GALLERY_IDS) {
    const choice = choices[id];
    if (choice) state.galleries[id] = progress(choice[0], choice[1]);
  }
  return state;
}

describe('getOutcome', () => {
  it('returns null before a strategy is submitted', () => {
    expect(getOutcome(galleries.planet, progress(null, 30))).toBeNull();
  });

  it('returns null for a corrupted strategy value', () => {
    const corrupted = { ...progress(null), strategy: 'z' } as unknown as GalleryProgress;
    expect(getOutcome(galleries.planet, corrupted)).toBeNull();
  });

  it.each(GALLERY_IDS.flatMap((id) => STRATEGY_IDS.map((s) => [id, s] as const)))(
    'maps %s strategy %s to its own scenario',
    (galleryId, strategy) => {
      const outcome = getOutcome(galleries[galleryId], progress(strategy, 0));
      expect(outcome?.galleryId).toBe(galleryId);
      expect(outcome?.scenario).toBe(galleries[galleryId].future[strategy]);
      expect(outcome?.scenario.strategyId).toBe(strategy);
    },
  );

  it.each<[number, InvestmentTier]>([
    [0, 'none'],
    [5, 'limited'],
    [10, 'limited'],
    [15, 'moderate'],
    [25, 'moderate'],
    [30, 'high'],
    [100, 'high'],
  ])('uses %i credits → %s description', (investment, tier) => {
    const outcome = getOutcome(galleries.planet, progress('b', investment));
    expect(outcome).toMatchObject({ investment, tier });
    expect(outcome?.description).toBe(`Test planet b ${tier} description.`);
  });

  it.each([-5, 7, 105, Number.NaN])('treats invalid stored amount %s as 0 credits', (amount) => {
    expect(getOutcome(galleries.planet, progress('a', amount))).toMatchObject({
      investment: 0,
      tier: 'none',
      description: 'Test planet a none description.',
    });
  });

  it('is deterministic', () => {
    const p = progress('c', 20);
    expect(getOutcome(fakeGallery('essentials'), p)).toEqual(getOutcome(fakeGallery('essentials'), p));
  });

  it('does not depend on opened stations', () => {
    const partial = { visited: [], strategy: 'a', investment: 15 } satisfies GalleryProgress;
    expect(getOutcome(galleries.planet, partial)?.tier).toBe('moderate');
  });
});

describe('getAllOutcomes', () => {
  it('returns nothing for a fresh visit', () => {
    expect(getAllOutcomes(createInitialVisitorState(), galleries)).toEqual([]);
  });

  it('follows GALLERY_IDS order and skips galleries without a strategy', () => {
    const state = stateWith({ essentials: ['c', 10], planet: ['a', 30], 'human-mind': ['b', 0] });
    const outcomes = getAllOutcomes(state, galleries);
    expect(outcomes.map((o) => o.galleryId)).toEqual(['planet', 'human-mind', 'essentials']);
    expect(outcomes.map((o) => o.tier)).toEqual(['high', 'none', 'limited']);
  });

  it('returns six outcomes when every gallery has a strategy', () => {
    const state = stateWith(Object.fromEntries(GALLERY_IDS.map((id) => [id, ['a', 0]])));
    expect(getAllOutcomes(state, galleries).map((o) => o.galleryId)).toEqual([...GALLERY_IDS]);
  });

  it('skips galleries missing from a partial registry', () => {
    const state = stateWith({ planet: ['a', 5], essentials: ['b', 5] });
    const outcomes = getAllOutcomes(state, { planet: galleries.planet });
    expect(outcomes.map((o) => o.galleryId)).toEqual(['planet']);
  });

  it('reflects a revised strategy and allocation immediately', () => {
    const state = stateWith({ planet: ['a', 5] });
    expect(getAllOutcomes(state, galleries)[0]?.description).toBe('Test planet a limited description.');
    state.galleries.planet = progress('c', 40);
    expect(getAllOutcomes(state, galleries)[0]?.description).toBe('Test planet c high description.');
  });
});

describe('getPreviewScenario', () => {
  it('always shows strategy A without touching progress', () => {
    const state = createInitialVisitorState();
    const before = structuredClone(state);
    expect(getPreviewScenario(galleries.planet)).toBe(galleries.planet.future.a);
    expect(state).toEqual(before);
  });
});

describe('getAlternativeFutures', () => {
  it('describes the two paths not taken at the same investment tier', () => {
    const outcome = getOutcome(galleries.planet, progress('b', 20));
    const alternatives = outcome ? getAlternativeFutures(galleries.planet, outcome) : [];
    expect(alternatives.map((a) => a.strategyId)).toEqual(['a', 'c']);
    expect(alternatives.map((a) => a.description)).toEqual([
      'Test planet a moderate description.',
      'Test planet c moderate description.',
    ]);
    expect(alternatives[0]?.scenario).toBe(galleries.planet.future.a);
  });
});

describe('getInvestmentPreview', () => {
  it('uses the submitted strategy and current tier', () => {
    expect(getInvestmentPreview(galleries.planet, progress('c', 15))).toMatchObject({
      tier: 'moderate',
      description: 'Test planet c moderate description.',
      isPreview: false,
    });
  });

  it('falls back to a labelled scenario A preview before a choice', () => {
    const preview = getInvestmentPreview(galleries.planet, progress(null, 30));
    expect(preview.scenario).toBe(galleries.planet.future.a);
    expect(preview).toMatchObject({ tier: 'high', isPreview: true });
  });

  it('treats an invalid stored amount as 0 credits in the preview', () => {
    expect(getInvestmentPreview(galleries.planet, progress(null, 7)).tier).toBe('none');
  });
});

describe('domain barrel', () => {
  it('re-exports the deprecated outcome helpers', async () => {
    const barrel = await import('@/domain');
    expect(barrel.getOutcome).toBe(getOutcome);
    expect(barrel.getAllOutcomes).toBe(getAllOutcomes);
  });
});
