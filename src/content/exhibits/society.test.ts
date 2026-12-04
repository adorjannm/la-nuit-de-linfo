import { describe, expect, it } from 'vitest';
import { SOCIETY_INDICATOR_IDS, societyIndicators } from '@/content/indicators/society';
import { sources } from '@/content/sources';
import { societySources } from '@/content/sources/society';
import { SOCIETY_REFLECTION, societyExhibits } from './society';

const GALLERIES = ['planet', 'society', 'health', 'technology', 'culture', 'exploration'];
// Speculative or decision-revealing language that must never appear in a gallery (V2 rules).
const FORBIDDEN = [/\b2046\b/, /\bweight\b/i, /\bscore\b/i, /\bwe recommend\b/i, /\byou should\b/i];

describe('Society exhibits (S1–S4)', () => {
  it('has exactly S1–S4, in order, all in the Society gallery', () => {
    expect(societyExhibits.map((exhibit) => exhibit.id)).toEqual(['S1', 'S2', 'S3', 'S4']);
    for (const exhibit of societyExhibits) expect(exhibit.galleryId).toBe('society');
  });

  it('has three past exhibits and one present (2026) exhibit', () => {
    expect(societyExhibits.filter((exhibit) => exhibit.era === 'past')).toHaveLength(3);
    const present = societyExhibits.filter((exhibit) => exhibit.era === 'present');
    expect(present.map((exhibit) => exhibit.id)).toEqual(['S4']);
    expect(present[0].period).toMatch(/2026$/);
  });

  it('keeps every past period inside 2006–2025', () => {
    for (const exhibit of societyExhibits.filter((entry) => entry.era === 'past')) {
      const [start, end] = exhibit.period.split('–').map(Number);
      expect(start).toBeGreaterThanOrEqual(2006);
      expect(end).toBeLessThanOrEqual(2025);
      expect(start).toBeLessThan(end);
    }
  });

  it.each(societyExhibits.map((exhibit) => [exhibit.id, exhibit] as const))(
    '%s is published with every text field filled',
    (_, exhibit) => {
      expect(exhibit.status).toBe('published');
      for (const field of ['title', 'period', 'summary', 'past', 'present', 'compromise'] as const) {
        expect(exhibit[field].trim().length, field).toBeGreaterThan(0);
      }
      expect(exhibit.summary.length).toBeLessThan(260);
    },
  );

  it.each(societyExhibits.map((exhibit) => [exhibit.id, exhibit] as const))(
    '%s names at least one benefit and one cost, each on a museum gallery',
    (_, exhibit) => {
      expect(exhibit.positiveEffects.length).toBeGreaterThan(0);
      expect(exhibit.negativeEffects.length).toBeGreaterThan(0);
      for (const effect of [...exhibit.positiveEffects, ...exhibit.negativeEffects]) {
        expect(GALLERIES).toContain(effect.galleryId);
        expect(['direct', 'resource', 'conditional']).toContain(effect.kind);
        expect(effect.text.trim().length).toBeGreaterThan(0);
      }
    },
  );

  it('follows the brief’s cross-gallery directions', () => {
    const costs = Object.fromEntries(societyExhibits.map((e) => [e.id, e.negativeEffects.map((x) => x.galleryId)]));
    const benefits = Object.fromEntries(societyExhibits.map((e) => [e.id, e.positiveEffects.map((x) => x.galleryId)]));
    expect(costs.S1).toContain('health');
    expect(benefits.S1).toContain('culture');
    expect(costs.S2).toContain('society');
    expect(benefits.S2).toContain('technology');
    expect(costs.S3).toContain('planet');
    expect(benefits.S3).toContain('society');
    expect(costs.S4).toContain('culture');
    expect(benefits.S4).toContain('society');
  });

  it('cites only registered sources and lists no unregistered assets', () => {
    for (const exhibit of societyExhibits) {
      expect(exhibit.sourceIds.length).toBeGreaterThan(0);
      for (const id of exhibit.sourceIds) expect(sources[id], id).toBeDefined();
      expect(exhibit.assetIds).toEqual([]);
    }
  });

  it('shows no future outcomes, weights or recommendations', () => {
    for (const exhibit of societyExhibits) {
      const text = [
        exhibit.summary,
        exhibit.past,
        exhibit.present,
        exhibit.compromise,
        ...[...exhibit.positiveEffects, ...exhibit.negativeEffects].map((effect) => effect.text),
      ].join(' ');
      for (const pattern of FORBIDDEN) expect(text, `${exhibit.id} ${pattern}`).not.toMatch(pattern);
    }
  });

  it('keeps the closing reflection', () => {
    expect(SOCIETY_REFLECTION).toMatch(/^Humanity has created unprecedented ways to connect, work and learn\./);
  });
});

describe('Society sources', () => {
  it('have unique IDs, https URLs and an access date', () => {
    const ids = societySources.map((source) => source.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const source of societySources) {
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('are all used by an exhibit or an indicator', () => {
    const used = new Set([
      ...societyExhibits.flatMap((exhibit) => exhibit.sourceIds),
      ...SOCIETY_INDICATOR_IDS.map((id) => societyIndicators[id].sourceId),
    ]);
    for (const source of societySources) expect(used.has(source.id), source.id).toBe(true);
  });
});

describe('Humanity in 100 People indicators', () => {
  it.each(SOCIETY_INDICATOR_IDS.map((id) => [id, societyIndicators[id]] as const))(
    '%s has a historical and a latest observation, no later than 2026',
    (_, indicator) => {
      expect(indicator.historical.year).toBeLessThan(indicator.latest.year);
      expect(indicator.latest.year).toBeLessThanOrEqual(2026);
      for (const { percent } of [indicator.historical, indicator.latest]) {
        expect(percent).toBeGreaterThanOrEqual(0);
        expect(percent).toBeLessThanOrEqual(100);
      }
      expect(sources[indicator.sourceId]).toBeDefined();
    },
  );

  it('maps each indicator to a different exhibit', () => {
    const exhibits = SOCIETY_INDICATOR_IDS.map((id) => societyIndicators[id].exhibitId).sort();
    expect(exhibits).toEqual(['S1', 'S2', 'S3', 'S4']);
  });
});
