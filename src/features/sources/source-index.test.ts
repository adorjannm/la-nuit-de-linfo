import { describe, expect, it } from 'vitest';
import { sources } from '@/content/sources';
import { planetGallery } from '@/content/galleries/planet';
import type { Gallery, Source } from '@/domain/types';
import { PUBLISHED_GALLERIES } from './published-galleries';
import { buildSourceIndex, formatSourceDate, galleryExhibits } from './source-index';

const src = (id: string): Source => ({
  id,
  title: `Title ${id}`,
  publisher: 'Publisher',
  url: `https://example.org/${id}`,
  accessed: '2026-12-03',
});

function withCitations(past: string[], futureA: string[]): Gallery {
  return {
    ...planetGallery,
    past: { ...planetGallery.past, sourceIds: past },
    present: { ...planetGallery.present, sourceIds: [] },
    future: {
      a: { ...planetGallery.future.a, exhibit: { ...planetGallery.future.a.exhibit, sourceIds: futureA } },
      b: { ...planetGallery.future.b, exhibit: { ...planetGallery.future.b.exhibit, sourceIds: [] } },
      c: { ...planetGallery.future.c, exhibit: { ...planetGallery.future.c.exhibit, sourceIds: [] } },
    },
  };
}

describe('buildSourceIndex', () => {
  it('lists each source once per gallery with every exhibit that cites it', () => {
    const index = buildSourceIndex([withCitations(['x', 'y'], ['x'])], { x: src('x'), y: src('y') });
    expect(index.groups).toHaveLength(1);
    const [x, y] = index.groups[0].entries;
    expect(x.source.id).toBe('x');
    expect(x.citedBy.map((c) => [c.exhibitId, c.kind])).toEqual([
      ['planet-past', 'fact'],
      ['planet-future-a', 'scenario'],
    ]);
    expect(y.citedBy).toHaveLength(1);
  });

  it('reports registered sources nobody cites and citations with no record', () => {
    const index = buildSourceIndex([withCitations(['x', 'ghost'], [])], { x: src('x'), z: src('z') });
    expect(index.uncited.map((s) => s.id)).toEqual(['z']);
    expect(index.missing).toEqual([{ exhibitId: 'planet-past', sourceId: 'ghost' }]);
  });

  it('drops galleries with no citations', () => {
    expect(buildSourceIndex([withCitations([], [])], {}).groups).toEqual([]);
  });
});

describe('published museum sources', () => {
  const index = buildSourceIndex(PUBLISHED_GALLERIES, sources);

  it('every citation resolves to a registered source', () => {
    expect(index.missing).toEqual([]);
  });

  it('lists every registered source exactly once, cited or not', () => {
    const shown = [
      ...new Set(index.groups.flatMap((g) => g.entries.map((e) => e.source.id))),
      ...index.uncited.map((s) => s.id),
    ];
    expect(shown.sort()).toEqual(Object.keys(sources).sort());
  });

  it('covers every exhibit of every published gallery', () => {
    for (const g of PUBLISHED_GALLERIES) expect(galleryExhibits(g)).toHaveLength(5);
  });

  it('only links to https URLs', () => {
    for (const s of Object.values(sources)) expect(new URL(s.url).protocol, s.id).toBe('https:');
  });
});

describe('formatSourceDate', () => {
  it('formats partial ISO dates without time zones', () => {
    expect(formatSourceDate('2026')).toBe('2026');
    expect(formatSourceDate('2025-07')).toBe('July 2025');
    expect(formatSourceDate('2022-04-04')).toBe('4 April 2022');
    expect(formatSourceDate('2023-12-08')).toBe('8 December 2023');
  });

  it('passes through unknown formats and handles empty values', () => {
    expect(formatSourceDate(undefined)).toBeNull();
    expect(formatSourceDate('')).toBeNull();
    expect(formatSourceDate('2025-13')).toBe('2025-13');
    expect(formatSourceDate('Spring 2025')).toBe('Spring 2025');
  });
});
