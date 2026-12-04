import { describe, expect, it } from 'vitest';
import { sources } from '@/content/sources';
import { healthSources } from '@/content/sources/health';
import { PIPELINE_STAGE_IDS, healthExhibits, healthPipeline, healthReflection, healthRoomIntro } from './health';

const textOf = (exhibit: (typeof healthExhibits)[number]) =>
  [
    exhibit.title,
    exhibit.summary,
    exhibit.past,
    exhibit.present,
    exhibit.compromise,
    ...exhibit.positiveEffects.map((effect) => effect.text),
    ...exhibit.negativeEffects.map((effect) => effect.text),
  ].join(' ');

describe('Health gallery exhibits', () => {
  it('holds exactly H1–H4, in order, all in the Health gallery', () => {
    expect(healthExhibits.map((exhibit) => exhibit.id)).toEqual(['H1', 'H2', 'H3', 'H4']);
    for (const exhibit of healthExhibits) expect(exhibit.galleryId).toBe('health');
  });

  it('has three past exhibits and one present (2026) exhibit', () => {
    expect(healthExhibits.filter((exhibit) => exhibit.era === 'past')).toHaveLength(3);
    expect(healthExhibits.filter((exhibit) => exhibit.era === 'present').map((exhibit) => exhibit.id)).toEqual(['H4']);
  });

  it('publishes every exhibit with past, present, effects, compromise and sources', () => {
    for (const exhibit of healthExhibits) {
      expect(exhibit.status, exhibit.id).toBe('published');
      for (const field of ['title', 'period', 'summary', 'past', 'present', 'compromise'] as const) {
        expect(exhibit[field].trim().length, `${exhibit.id}.${field}`).toBeGreaterThan(0);
      }
      expect(exhibit.positiveEffects.length, exhibit.id).toBeGreaterThan(0);
      expect(exhibit.negativeEffects.length, exhibit.id).toBeGreaterThan(0);
      expect(exhibit.sourceIds.length, exhibit.id).toBeGreaterThan(0);
    }
  });

  it('keeps periods inside 2006–2025', () => {
    for (const exhibit of healthExhibits) {
      const [start, end] = exhibit.period.split('–').map(Number);
      expect(start, exhibit.id).toBeGreaterThanOrEqual(2006);
      expect(end, exhibit.id).toBeLessThanOrEqual(2025);
      expect(start, exhibit.id).toBeLessThanOrEqual(end);
    }
  });

  it('names a cost on another gallery for every exhibit except where the brief puts it in Health itself', () => {
    // H1's main cost (antimicrobial resistance) is in Health; it also carries a sourced Planet risk.
    for (const exhibit of healthExhibits) {
      const elsewhere = exhibit.negativeEffects.some((effect) => effect.galleryId !== 'health');
      expect(elsewhere, exhibit.id).toBe(true);
    }
  });

  it('cites only sources that exist in the shared registry', () => {
    for (const exhibit of healthExhibits) {
      for (const id of exhibit.sourceIds) expect(sources[id], `${exhibit.id} → ${id}`).toBeDefined();
    }
    for (const id of healthPipeline.sourceIds) expect(sources[id], `pipeline → ${id}`).toBeDefined();
  });

  it('stays neutral: no scores, weights, bands, recommendations or 2046 outcomes', () => {
    const forbidden = /\b(score|weight|band|recommend|should (?:keep|eliminate|deprioriti[sz]e)|2046|eliminat)/i;
    for (const exhibit of healthExhibits) expect(textOf(exhibit), exhibit.id).not.toMatch(forbidden);
    expect(healthRoomIntro).not.toMatch(forbidden);
    expect(healthReflection).toMatch(/limited resources/);
  });

  it('does not suggest removing necessary veterinary treatment', () => {
    const h1 = healthExhibits[0];
    expect(h1.present).toMatch(/necessary care, and stays/);
    expect(h1.compromise).toMatch(/Necessary veterinary treatment is not in question/);
  });

  it('separates consumer wellness features from authorised medical devices', () => {
    const h3 = healthExhibits[2];
    expect(h3.present).toMatch(/consumer wellness/);
    expect(h3.present).toMatch(/medical devices?/);
  });
});

describe('Research Pipeline', () => {
  it('runs from discovery to patient access', () => {
    expect(healthPipeline.stages.map((stage) => stage.id)).toEqual([...PIPELINE_STAGE_IDS]);
  });

  it('connects every one of the four exhibits to at least one stage', () => {
    const linked = new Set(healthPipeline.stages.flatMap((stage) => stage.links.map((link) => link.exhibitId)));
    expect([...linked].sort()).toEqual(['H1', 'H2', 'H3', 'H4']);
  });

  it('is a supporting installation, not a fifth exhibit', () => {
    expect(healthPipeline.id).not.toMatch(/^[PSHTCE][1-4]$/);
  });
});

describe('Health sources', () => {
  it('have unique, prefixed IDs and https links with an access date', () => {
    const ids = healthSources.map((source) => source.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const source of healthSources) {
      expect(source.id).toMatch(/^health-[a-z0-9-]+$/);
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('are all used by an exhibit or the pipeline', () => {
    const cited = new Set([...healthExhibits.flatMap((exhibit) => exhibit.sourceIds), ...healthPipeline.sourceIds]);
    for (const source of healthSources) expect(cited.has(source.id), source.id).toBe(true);
  });
});
