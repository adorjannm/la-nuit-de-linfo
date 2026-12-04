import { describe, expect, it } from 'vitest';
import { sources } from '@/content/sources';
import { EXPLORATION_REFLECTION, explorationExhibits, type MuseumExhibit } from './exploration';

const textFields = (exhibit: MuseumExhibit) => [
  exhibit.title,
  exhibit.period,
  exhibit.summary,
  exhibit.past,
  exhibit.present,
  exhibit.compromise,
  ...exhibit.positiveEffects.map((effect) => effect.text),
  ...exhibit.negativeEffects.map((effect) => effect.text),
];

const effects = (list: MuseumExhibit['positiveEffects']) => list.map(({ galleryId, kind }) => `${galleryId}:${kind}`);

describe('Exploration exhibits', () => {
  it('holds E1–E4 in order, all in Exploration', () => {
    expect(explorationExhibits.map((exhibit) => exhibit.id)).toEqual(['E1', 'E2', 'E3', 'E4']);
    expect(explorationExhibits.every((exhibit) => exhibit.galleryId === 'exploration')).toBe(true);
  });

  it('has exactly one present-day exhibit, E1, and three past ones within 2006–2025', () => {
    expect(explorationExhibits.filter((exhibit) => exhibit.era === 'present').map((exhibit) => exhibit.id)).toEqual(['E1']);
    for (const exhibit of explorationExhibits.filter((entry) => entry.era === 'past')) {
      const years = exhibit.period.match(/\d{4}/g)?.map(Number) ?? [];
      expect(years.length, exhibit.id).toBeGreaterThan(0);
      expect(years.every((year) => year >= 2006 && year <= 2025), exhibit.id).toBe(true);
    }
  });

  it('is published with every text field filled', () => {
    for (const exhibit of explorationExhibits) {
      expect(exhibit.status, exhibit.id).toBe('published');
      for (const field of textFields(exhibit)) expect(field.trim().length, exhibit.id).toBeGreaterThan(0);
      expect(exhibit.positiveEffects.length, exhibit.id).toBeGreaterThan(0);
      expect(exhibit.negativeEffects.length, exhibit.id).toBeGreaterThan(0);
    }
  });

  it('follows the gallery brief for the galleries each exhibit helps and costs', () => {
    const byId = Object.fromEntries(explorationExhibits.map((exhibit) => [exhibit.id, exhibit]));
    expect(effects(byId.E1.positiveEffects)).toEqual(['society:direct']);
    expect(effects(byId.E1.negativeEffects)).toEqual(['exploration:direct']);
    expect(effects(byId.E2.positiveEffects)).toEqual(['exploration:direct']);
    expect(effects(byId.E2.negativeEffects)).toEqual(['planet:direct']);
    expect(effects(byId.E3.positiveEffects)).toEqual(['planet:direct']);
    expect(effects(byId.E3.negativeEffects)).toEqual(['exploration:resource']);
    expect(effects(byId.E4.positiveEffects)).toEqual(['exploration:direct']);
    expect(effects(byId.E4.negativeEffects)).toEqual(['planet:conditional']);
  });

  it('labels Earth observation’s cost as resource allocation, and separates research from extraction', () => {
    const [, , e3, e4] = explorationExhibits;
    expect(e3.negativeEffects[0].text).toMatch(/resource-allocation trade-off rather than a harmful effect/);
    expect(`${e4.present} ${e4.compromise}`).toMatch(/extraction|mining/);
  });

  it('cites only registered sources', () => {
    for (const exhibit of explorationExhibits) {
      expect(exhibit.sourceIds.length, exhibit.id).toBeGreaterThan(0);
      const missing = exhibit.sourceIds.filter((id) => !(id in sources));
      expect(missing, exhibit.id).toEqual([]);
    }
  });

  it('stays neutral: no 2046 outcomes, weights, scores or elimination wording', () => {
    const forbidden = /2046|weight|\bscores?\b|\bbands?\b|recommend|eliminat|deprioriti|colony|colonies/i;
    for (const exhibit of explorationExhibits) {
      for (const field of textFields(exhibit)) expect(field, exhibit.id).not.toMatch(forbidden);
    }
  });

  it('keeps the closing reflection from the gallery brief', () => {
    expect(EXPLORATION_REFLECTION).toBe(
      'Humanity has always explored the unknown. Every frontier offers knowledge and opportunity, but reaching it requires resources, responsibility and difficult choices.',
    );
  });
});
