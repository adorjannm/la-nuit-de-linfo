import { describe, expect, it } from 'vitest';
import { cultureExhibits } from '@/content/exhibits/culture';
import { explorationExhibits } from '@/content/exhibits/exploration';
import { healthExhibits } from '@/content/exhibits/health';
import { planetExhibits } from '@/content/exhibits/planet';
import { societyExhibits } from '@/content/exhibits/society';
import { technologyExhibits } from '@/content/exhibits/technology';
import { GALLERY_IDS } from '@/domain/constants';
import { validateTimeline } from '@/domain/timeline';
import type { GalleryId } from '@/domain/types';
import { TIMELINES } from './timeline-registry';

const EXHIBITS: Record<GalleryId, readonly { id: string; title: string; era: string; sourceIds: readonly string[] }[]> = {
  planet: planetExhibits,
  society: societyExhibits,
  health: healthExhibits,
  technology: technologyExhibits,
  culture: cultureExhibits,
  exploration: explorationExhibits,
};

describe('timeline registry', () => {
  it.each(GALLERY_IDS)('%s has a valid timeline of 3 past items and 1 present item', (id) => {
    expect(validateTimeline(TIMELINES[id], id)).toEqual([]);
  });

  it('uses item IDs that are unique across the museum and prefixed by their gallery', () => {
    const ids = GALLERY_IDS.flatMap((id) => TIMELINES[id].items.map((item) => item.id));
    expect(new Set(ids).size).toBe(24);
    for (const id of GALLERY_IDS) {
      for (const item of TIMELINES[id].items) expect(item.id.startsWith(`${id}-`)).toBe(true);
    }
  });

  it.each(GALLERY_IDS)('%s offers exactly the four exhibits its room shows, with their sources', (id) => {
    const exhibits = EXHIBITS[id];
    const items = TIMELINES[id].items;
    expect(items.map((item) => item.title).sort()).toEqual(exhibits.map((e) => e.title).sort());
    for (const item of items) {
      const exhibit = exhibits.find((e) => e.title === item.title)!;
      expect(item.period).toBe(exhibit.era);
      expect(item.sourceIds).toEqual(exhibit.sourceIds);
      expect(item.sourceIds.length).toBeGreaterThan(0);
    }
    expect(items[3].yearLabel).toBe('2026');
  });

  it('writes every 2046 text as its own scenario: no placeholders, no repeats', () => {
    const texts = GALLERY_IDS.flatMap((id) => [
      TIMELINES[id].original2046,
      ...TIMELINES[id].items.map((item) => item.withoutIt2046),
    ]);
    expect(new Set(texts).size).toBe(30);
    for (const text of texts) {
      expect(text).not.toMatch(/\[Demo\]|placeholder|TODO/i);
      expect(text.length).toBeGreaterThan(80);
    }
  });
});
