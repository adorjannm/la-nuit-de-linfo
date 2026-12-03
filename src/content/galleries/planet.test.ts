import { describe, expect, it } from 'vitest';
import { STRATEGY_IDS, INVESTMENT_TIERS } from '@/domain/constants';
import { sources } from '@/content/sources';
import { FUTURE_LABEL, planetGallery } from './planet';

const futures = STRATEGY_IDS.map((id) => planetGallery.future[id]);
const exhibits = [planetGallery.past, planetGallery.present, ...futures.map((f) => f.exhibit)];

describe('planet gallery content', () => {
  it('has the right periods and gallery IDs', () => {
    expect(planetGallery.past.period).toBe('past');
    expect(planetGallery.present.period).toBe('present');
    for (const f of futures) expect(f.exhibit.period).toBe('future');
    for (const e of exhibits) expect(e.galleryId).toBe('planet');
  });

  it('uses five unique exhibit IDs', () => {
    expect(new Set(exhibits.map((e) => e.id)).size).toBe(5);
  });

  it('aligns strategies across scenarios and dilemma options', () => {
    for (const id of STRATEGY_IDS) expect(planetGallery.future[id].strategyId).toBe(id);
    expect(planetGallery.dilemma.options.map((o) => o.id)).toEqual([...STRATEGY_IDS]);
  });

  it('labels every future exhibit as a scenario, not a prediction', () => {
    for (const f of futures) expect(f.exhibit.summary.startsWith(FUTURE_LABEL)).toBe(true);
  });

  it('describes every investment tier', () => {
    for (const f of futures)
      for (const tier of INVESTMENT_TIERS) expect(f.byInvestment[tier].trim()).not.toBe('');
  });

  it('cites at least one existing source per exhibit', () => {
    for (const e of exhibits) {
      expect(e.sourceIds.length).toBeGreaterThan(0);
      for (const id of e.sourceIds) expect(sources[id], `${e.id} → ${id}`).toBeDefined();
    }
  });
});
