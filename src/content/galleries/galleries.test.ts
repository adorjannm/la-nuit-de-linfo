import { describe, expect, it } from 'vitest';
import { INVESTMENT_TIERS, STRATEGY_IDS } from '@/domain/constants';
import type { Gallery, Source } from '@/domain/types';
import { sources } from '@/content/sources';
import { beyondEarthSources } from '@/content/sources/beyond-earth';
import { essentialsSources } from '@/content/sources/essentials';
import { humanBodySources } from '@/content/sources/human-body';
import { humanMindSources } from '@/content/sources/human-mind';
import { livingTogetherSources } from '@/content/sources/living-together';
import { planetSources } from '@/content/sources/planet';
import { getGalleryName } from '@/features/atrium/gallery-directory';
import { beyondEarthGallery } from './beyond-earth';
import { humanBodyGallery } from './human-body';
import { humanMindGallery } from './human-mind';
import { livingTogetherGallery } from './living-together';
import { FUTURE_LABEL } from './planet';

/**
 * The four D6 galleries (#8), each checked against the rules the Planet and Essentials
 * files follow (those two keep their own tests). One case per gallery and its sources file.
 */
const CASES: { id: string; gallery: Gallery; gallerySources: readonly Source[] }[] = [
  { id: 'human-body', gallery: humanBodyGallery, gallerySources: humanBodySources },
  { id: 'human-mind', gallery: humanMindGallery, gallerySources: humanMindSources },
  { id: 'beyond-earth', gallery: beyondEarthGallery, gallerySources: beyondEarthSources },
  { id: 'living-together', gallery: livingTogetherGallery, gallerySources: livingTogetherSources },
];

describe.each(CASES)('$id gallery content', ({ id, gallery, gallerySources }) => {
  const futures = STRATEGY_IDS.map((strategy) => gallery.future[strategy]);
  const exhibits = [gallery.past, gallery.present, ...futures.map((f) => f.exhibit)];

  it('uses its ID and the name the atrium shows', () => {
    expect(gallery.id).toBe(id);
    expect(gallery.title).toBe(getGalleryName(gallery.id));
  });

  it('has the right periods and gallery IDs', () => {
    expect(gallery.past.period).toBe('past');
    expect(gallery.present.period).toBe('present');
    for (const f of futures) expect(f.exhibit.period).toBe('future');
    for (const e of exhibits) expect(e.galleryId).toBe(id);
  });

  it('follows the exhibit ID convention', () => {
    expect(exhibits.map((e) => e.id)).toEqual([
      `${id}-past`,
      `${id}-present`,
      `${id}-future-a`,
      `${id}-future-b`,
      `${id}-future-c`,
    ]);
  });

  it('aligns strategies across scenarios and dilemma options', () => {
    for (const strategy of STRATEGY_IDS) expect(gallery.future[strategy].strategyId).toBe(strategy);
    expect(gallery.dilemma.options.map((o) => o.id)).toEqual([...STRATEGY_IDS]);
  });

  it('labels every future exhibit as a scenario, not a prediction', () => {
    for (const f of futures) expect(f.exhibit.summary.startsWith(FUTURE_LABEL), f.exhibit.id).toBe(true);
  });

  it('fills in every scenario field and investment tier', () => {
    for (const f of futures) {
      for (const text of [f.foundations, f.enablingConditions, f.remainingChallenge, f.letterFragment]) {
        expect(text.trim(), f.exhibit.id).not.toBe('');
      }
      for (const tier of INVESTMENT_TIERS) expect(f.byInvestment[tier].trim(), `${f.exhibit.id} ${tier}`).not.toBe('');
    }
  });

  it('cites at least one existing source per exhibit', () => {
    for (const e of exhibits) {
      expect(e.sourceIds.length, e.id).toBeGreaterThan(0);
      for (const sourceId of e.sourceIds) expect(sources[sourceId], `${e.id} → ${sourceId}`).toBeDefined();
    }
  });

  it('cites every source it registers', () => {
    const cited = new Set(exhibits.flatMap((e) => e.sourceIds));
    for (const s of gallerySources) expect(cited.has(s.id), s.id).toBe(true);
  });

  it('only links to https sources with an access date', () => {
    for (const s of gallerySources) {
      expect(s.url.startsWith('https://'), s.id).toBe(true);
      expect(s.accessed, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe('museum sources', () => {
  it('never gives two sources the same ID, across all six galleries', () => {
    const ids = [
      planetSources,
      humanBodySources,
      humanMindSources,
      beyondEarthSources,
      livingTogetherSources,
      essentialsSources,
    ]
      .flat()
      .map((s) => s.id);
    expect(ids.filter((sourceId, index) => ids.indexOf(sourceId) !== index)).toEqual([]);
  });
});
