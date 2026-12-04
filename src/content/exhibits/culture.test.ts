import { describe, expect, it } from 'vitest';
import { sources } from '@/content/sources';
import { cultureSources } from '@/content/sources/culture';
import { voiceRecordings } from '@/features/exhibits/installations/culture';
import type { AssetCredit } from '@/domain/types';
import { CULTURE_REFLECTION, cultureExhibits } from './culture';
import { cultureSupporting } from './culture-supporting';

const TEXT_FIELDS = ['title', 'period', 'summary', 'past', 'present', 'compromise'] as const;
const FORBIDDEN = /2046|\bscores?\b|\bweights?\b|eliminat|deprioriti[sz]/i;

describe('Culture gallery exhibits', () => {
  it('has exactly C1–C4 in order, all in the culture gallery and published', () => {
    expect(cultureExhibits.map((e) => e.id)).toEqual(['C1', 'C2', 'C3', 'C4']);
    for (const exhibit of cultureExhibits) {
      expect(exhibit.galleryId).toBe('culture');
      expect(exhibit.status).toBe('published');
    }
  });

  it('has three past exhibits inside 2006–2025 and one present exhibit ending in 2026', () => {
    const present = cultureExhibits.filter((e) => e.era === 'present');
    expect(present.map((e) => e.id)).toEqual(['C3']);
    for (const exhibit of cultureExhibits) {
      const years = exhibit.period.match(/\d{4}/g)?.map(Number) ?? [];
      expect(years.length, exhibit.id).toBeGreaterThan(0);
      expect(Math.min(...years), exhibit.id).toBeGreaterThanOrEqual(2006);
      expect(Math.max(...years), exhibit.id).toBe(exhibit.era === 'present' ? 2026 : Math.min(Math.max(...years), 2025));
    }
  });

  it('fills every text field and has effects on both sides', () => {
    for (const exhibit of cultureExhibits) {
      for (const field of TEXT_FIELDS) expect(exhibit[field].trim(), `${exhibit.id}.${field}`).not.toBe('');
      expect(exhibit.positiveEffects.length, exhibit.id).toBeGreaterThan(0);
      expect(exhibit.negativeEffects.length, exhibit.id).toBeGreaterThan(0);
      for (const effect of [...exhibit.positiveEffects, ...exhibit.negativeEffects]) {
        expect(effect.text.trim(), exhibit.id).not.toBe('');
      }
    }
  });

  it('never mentions futures, weights, scores or elimination', () => {
    for (const exhibit of cultureExhibits) {
      const text = [
        ...TEXT_FIELDS.map((field) => exhibit[field]),
        ...exhibit.positiveEffects.map((e) => e.text),
        ...exhibit.negativeEffects.map((e) => e.text),
      ].join(' ');
      expect(text, exhibit.id).not.toMatch(FORBIDDEN);
    }
    for (const installation of cultureSupporting) expect(installation.summary).not.toMatch(FORBIDDEN);
    expect(CULTURE_REFLECTION).not.toMatch(FORBIDDEN);
  });

  it('cites only registered sources, and every culture source is cited', () => {
    const cited = new Set(cultureExhibits.flatMap((e) => e.sourceIds));
    for (const id of cited) expect(sources[id], id).toBeDefined();
    for (const source of cultureSources) expect(cited.has(source.id), source.id).toBe(true);
    const ids = cultureSources.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const source of cultureSources) expect(source.url).toMatch(/^https:\/\//);
  });
});

describe('Culture supporting installations', () => {
  it('uses room-exhibit IDs that can never be mistaken for exhibit IDs', () => {
    expect(cultureSupporting.map((s) => s.id)).toEqual(['memory-core', 'voice-of-humanity', 'voices-of-identity']);
    for (const installation of cultureSupporting) expect(installation.id).not.toMatch(/^[PSHTCE][1-4]$/);
  });

  it('lists only registered culture audio for The Voice of Humanity', () => {
    const audio = (id: string, kind: AssetCredit['kind'] = 'audio'): AssetCredit => ({
      id, path: `/assets/audio/${id}.ogg`, kind, title: id, author: 'Someone', sourceUrl: 'https://example.org', license: 'CC0 1.0', alt: 'Transcript.',
    });
    const registry = {
      b: audio('culture-voice-b'),
      a: audio('culture-voice-a'),
      other: audio('planet-wind'),
      image: audio('culture-voice-image', 'image'),
    };
    expect(voiceRecordings(registry).map((r) => r.id)).toEqual(['culture-voice-a', 'culture-voice-b']);
    const installed = voiceRecordings();
    expect(installed.map((r) => r.id)).toEqual([
      'culture-voice-arabic',
      'culture-voice-hindi',
      'culture-voice-japanese',
      'culture-voice-kapampangan',
      'culture-voice-mandarin',
      'culture-voice-southern-sotho',
    ]);
    for (const recording of installed) {
      expect(recording.alt, recording.id).toMatch(/born free and equal in dignity and rights/);
      expect(recording.sourceUrl, recording.id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });
});
