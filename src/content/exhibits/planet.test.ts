import { describe, expect, it } from 'vitest';
import { sources } from '@/content/sources';
import { planetExhibits } from './planet';

describe('Planet exhibits (P1–P4)', () => {
  it('lists exactly P1–P4 in order, three past and one present', () => {
    expect(planetExhibits.map((e) => e.id)).toEqual(['P1', 'P2', 'P3', 'P4']);
    expect(planetExhibits.filter((e) => e.era === 'present').map((e) => e.id)).toEqual(['P4']);
  });

  it.each(planetExhibits)('$id fills every published field', (exhibit) => {
    expect(exhibit.galleryId).toBe('planet');
    expect(exhibit.status).toBe('published');
    for (const field of ['title', 'period', 'summary', 'past', 'present', 'compromise'] as const) {
      expect(exhibit[field].trim(), field).not.toBe('');
    }
    expect(exhibit.positiveEffects.length).toBeGreaterThan(0);
    expect(exhibit.negativeEffects.length).toBeGreaterThan(0);
    if (exhibit.era === 'past') {
      const [start, end] = exhibit.period.split('–').map(Number);
      expect(start).toBeGreaterThanOrEqual(2006);
      expect(end).toBeLessThanOrEqual(2025);
    } else {
      expect(exhibit.period).toBe('2026');
    }
  });

  it.each(planetExhibits)('$id cites only registered sources', (exhibit) => {
    expect(exhibit.sourceIds.length).toBeGreaterThan(0);
    for (const id of exhibit.sourceIds) expect(sources[id], id).toBeDefined();
  });

  it.each(planetExhibits)('$id stays neutral: no scores, recommendations or 2046 outcomes', (exhibit) => {
    const text = [
      exhibit.summary,
      exhibit.past,
      exhibit.present,
      exhibit.compromise,
      ...exhibit.positiveEffects.map((e) => e.text),
      ...exhibit.negativeEffects.map((e) => e.text),
    ].join(' ');
    expect(text).not.toMatch(/\b2046\b|recommend|should (?:be )?(?:eliminat|deprioriti|keep)|score|weight/i);
  });
});
