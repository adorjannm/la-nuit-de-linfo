import { describe, expect, it } from 'vitest';
import { essentialsGallery } from '@/content/galleries/essentials';
import { planetGallery } from '@/content/galleries/planet';
import { STATIONS, STRATEGY_IDS } from '@/domain/constants';
import { getAllOutcomes, getInvestmentTier, getOutcome } from '@/domain/decisions';
import type { Gallery } from '@/domain/types';
import { createInitialVisitorState } from '@/domain/visitor';
import { HALL_GALLERIES } from './gallery-registry';

// #21: the room and the Hall resolve Planet and Essentials from the same reviewed content,
// and each saved strategy selects that gallery's corresponding real 2046 exhibit.

const SOURCED: readonly Gallery[] = [planetGallery, essentialsGallery];

describe.each(SOURCED.map((gallery) => [gallery.id, gallery] as const))(
  'sourced gallery %s',
  (id, gallery) => {
    it('is the exact object the Hall reads', () => {
      expect(HALL_GALLERIES[id]).toBe(gallery);
    });

    it.each(STRATEGY_IDS.flatMap((s) => [0, 5, 15, 30].map((amount) => [s, amount] as const)))(
      'strategy %s with %i credits selects the real exhibit and tier text',
      (strategy, investment) => {
        const outcome = getOutcome(HALL_GALLERIES[id], {
          visited: [...STATIONS],
          strategy,
          investment,
        });
        const scenario = gallery.future[strategy];
        expect(outcome?.scenario).toBe(scenario);
        expect(outcome?.scenario.exhibit.galleryId).toBe(id);
        expect(outcome?.scenario.exhibit.period).toBe('future');
        expect(outcome?.description).toBe(scenario.byInvestment[getInvestmentTier(investment)]);
      },
    );
  },
);

it('a two-gallery visit yields both real outcomes in Hall order', () => {
  const state = createInitialVisitorState();
  state.galleries.essentials = { visited: [...STATIONS], strategy: 'c', investment: 20 };
  state.galleries.planet = { visited: [...STATIONS], strategy: 'b', investment: 30 };
  const outcomes = getAllOutcomes(state, HALL_GALLERIES);
  expect(outcomes.map((o) => o.galleryId)).toEqual(['planet', 'essentials']);
  expect(outcomes[0]?.scenario).toBe(planetGallery.future.b);
  expect(outcomes[1]?.scenario).toBe(essentialsGallery.future.c);
  expect(outcomes[1]?.description).toBe(essentialsGallery.future.c.byInvestment.moderate);
});
