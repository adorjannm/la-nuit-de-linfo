import { describe, expect, it } from 'vitest';
import { sources } from '@/content/sources';
import { technologySources } from '@/content/sources/technology';
import { technologyExhibits, technologyReflection } from './technology';

const TEXT_FIELDS = ['title', 'period', 'summary', 'past', 'present', 'compromise'] as const;

describe('Technology exhibits', () => {
  it('holds exactly T1–T4 in order, all in the Technology gallery', () => {
    expect(technologyExhibits.map((exhibit) => exhibit.id)).toEqual(['T1', 'T2', 'T3', 'T4']);
    for (const exhibit of technologyExhibits) expect(exhibit.galleryId).toBe('technology');
  });

  it('has three past exhibits and one present (2026) exhibit', () => {
    expect(technologyExhibits.filter((exhibit) => exhibit.era === 'past')).toHaveLength(3);
    expect(technologyExhibits.filter((exhibit) => exhibit.era === 'present').map((exhibit) => exhibit.id)).toEqual(['T1']);
  });

  it.each(technologyExhibits)('$id fills every text field and is published', (exhibit) => {
    for (const field of TEXT_FIELDS) expect(exhibit[field].trim(), field).not.toBe('');
    expect(exhibit.status).toBe('published');
    // A plaque is one or two sentences.
    expect(exhibit.summary.split(/(?<=[.!?])\s+/).length).toBeLessThanOrEqual(2);
  });

  it.each(technologyExhibits)('$id has a period inside 2006–2025', (exhibit) => {
    const match = /^(\d{4})–(\d{4})$/.exec(exhibit.period);
    expect(match, exhibit.period).not.toBeNull();
    const [start, end] = [Number(match![1]), Number(match![2])];
    expect(start).toBeGreaterThanOrEqual(2006);
    expect(end).toBeLessThanOrEqual(2025);
    expect(start).toBeLessThan(end);
  });

  it.each(technologyExhibits)('$id shows a gain and a cost to another gallery', (exhibit) => {
    expect(exhibit.positiveEffects.length).toBeGreaterThan(0);
    expect(exhibit.negativeEffects.some((effect) => effect.galleryId !== 'technology')).toBe(true);
    for (const effect of [...exhibit.positiveEffects, ...exhibit.negativeEffects]) {
      expect(effect.text.trim()).not.toBe('');
    }
  });

  it.each(technologyExhibits)('$id cites sources that resolve in the shared index', (exhibit) => {
    expect(exhibit.sourceIds.length).toBeGreaterThan(0);
    for (const id of exhibit.sourceIds) expect(sources[id], id).toBeDefined();
  });

  it('cites every Technology source at least once and none twice in the file', () => {
    const cited = new Set(technologyExhibits.flatMap((exhibit) => exhibit.sourceIds));
    const ids = technologySources.map((source) => source.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(cited.has(id), id).toBe(true);
    for (const source of technologySources) expect(source.url).toMatch(/^https:\/\//);
  });

  it('keeps future outcomes, weights and decision controls out of the gallery text', () => {
    const text = JSON.stringify(technologyExhibits) + technologyReflection;
    expect(text).not.toMatch(/\b2046\b|\bweight|\bscore|\bcredit|\binvest|\beliminat|\brecommend/i);
  });
});
