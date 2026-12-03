import { describe, expect, it } from 'vitest';
import { GALLERY_IDS, STRATEGY_IDS } from '@/domain/constants';
import {
  getAllOutcomes,
  getAlternativeFutures,
  getInvestmentPreview,
  getOutcome,
  getPreviewScenario,
} from '@/domain/decisions';
import { buildLetter, LETTER_CAVEAT, LETTER_CLOSING, LETTER_SALUTATION } from '@/domain/letter';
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

describe('buildLetter', () => {
  it('uses the fixed salutation, closing and scenario caveat', () => {
    const letter = buildLetter([]);
    expect(letter.salutation).toBe(LETTER_SALUTATION);
    expect(letter.closing).toBe(LETTER_CLOSING);
    expect(letter.paragraphs.at(-1)).toBe(LETTER_CAVEAT);
  });

  it('writes one paragraph per outcome in Hall order, between intro and caveat', () => {
    const state = stateWith(
      Object.fromEntries(GALLERY_IDS.map((id, i) => [id, [STRATEGY_IDS[i % 3], i * 5]])),
    );
    const outcomes = getAllOutcomes(state, galleries);
    const letter = buildLetter([...outcomes].reverse());
    expect(letter.paragraphs).toHaveLength(GALLERY_IDS.length + 2);
    GALLERY_IDS.forEach((id, i) => {
      expect(letter.paragraphs[i + 1]).toContain(`Test ${id} ${STRATEGY_IDS[i % 3]} letter fragment.`);
    });
    expect(letter.paragraphs[1]).toBe(
      'Test planet a letter fragment. Test planet a none description.',
    );
  });

  it('mentions how many galleries and credits were committed', () => {
    const outcomes = getAllOutcomes(stateWith({ planet: ['a', 30], essentials: ['b', 25] }), galleries);
    expect(buildLetter(outcomes).paragraphs[0]).toContain('2 galleries and invested 55 of your 100');
    expect(buildLetter(outcomes.slice(0, 1)).paragraphs[0]).toContain('one gallery and invested 30');
  });

  it('is deterministic and does not mutate its input', () => {
    const outcomes = getAllOutcomes(stateWith({ essentials: ['c', 10], planet: ['a', 30] }), galleries);
    const snapshot = outcomes.map((o) => o.galleryId);
    expect(buildLetter(outcomes)).toEqual(buildLetter(outcomes));
    expect(outcomes.map((o) => o.galleryId)).toEqual(snapshot);
  });

  it('skips empty authored text without leaving blank paragraphs', () => {
    const gallery = fakeGallery('planet');
    gallery.future.a.letterFragment = '  ';
    gallery.future.a.byInvestment.none = '';
    const outcome = getOutcome(gallery, progress('a', 0));
    const letter = buildLetter(outcome ? [outcome] : []);
    expect(letter.paragraphs).toHaveLength(2);
    expect(letter.paragraphs.every((p) => p.trim().length > 0)).toBe(true);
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
  it('re-exports the letter and outcome helpers', async () => {
    const barrel = await import('@/domain');
    expect(barrel.buildLetter).toBe(buildLetter);
    expect(barrel.getOutcome).toBe(getOutcome);
    expect(barrel.getAllOutcomes).toBe(getAllOutcomes);
  });
});
