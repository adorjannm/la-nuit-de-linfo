import { describe, expect, it } from 'vitest';
import { STRATEGY_IDS, INVESTMENT_TIERS } from '@/domain/constants';
import { sources } from '@/content/sources';
import { essentialsSources } from '@/content/sources/essentials';
import { planetSources } from '@/content/sources/planet';
import { FUTURE_LABEL } from './planet';
import { essentialsGallery } from './essentials';

const futures = STRATEGY_IDS.map((id) => essentialsGallery.future[id]);
const exhibits = [
  essentialsGallery.past,
  essentialsGallery.present,
  ...futures.map((f) => f.exhibit),
];

describe('essentials gallery content', () => {
  it('has the right periods and gallery IDs', () => {
    expect(essentialsGallery.id).toBe('essentials');
    expect(essentialsGallery.past.period).toBe('past');
    expect(essentialsGallery.present.period).toBe('present');
    for (const f of futures) expect(f.exhibit.period).toBe('future');
    for (const e of exhibits) expect(e.galleryId).toBe('essentials');
  });

  it('follows the exhibit ID convention', () => {
    expect(exhibits.map((e) => e.id)).toEqual([
      'essentials-past',
      'essentials-present',
      'essentials-future-a',
      'essentials-future-b',
      'essentials-future-c',
    ]);
  });

  it('aligns strategies across scenarios and dilemma options', () => {
    for (const id of STRATEGY_IDS) expect(essentialsGallery.future[id].strategyId).toBe(id);
    expect(essentialsGallery.dilemma.options.map((o) => o.id)).toEqual([...STRATEGY_IDS]);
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

  it('uses source IDs that do not collide with other galleries', () => {
    const ids = [...planetSources, ...essentialsSources].map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only links to https sources with an access date', () => {
    for (const s of essentialsSources) {
      expect(s.url.startsWith('https://'), s.id).toBe(true);
      expect(s.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
