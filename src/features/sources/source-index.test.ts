import { describe, expect, it } from 'vitest';
import { sources } from '@/content/sources';
import { planetGallery } from '@/content/galleries/planet';
import { GALLERY_IDS } from '@/domain/constants';
import type { Gallery, Source } from '@/domain/types';
import { PUBLISHED_GALLERIES } from './published-galleries';
import {
  OTHER_ROOM,
  buildSourceIndex,
  formatSourceDate,
  galleryExhibits,
  sourceAnchor,
} from './source-index';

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

  it('keeps a shared report under both rooms, each with a unique anchor', () => {
    const planet = withCitations(['shared', 'x'], []);
    const essentials = asRoom(withCitations([], ['shared']), 'essentials');
    const index = buildSourceIndex([planet, essentials], {
      shared: src('shared'),
      x: src('x'),
    });

    const rows = allRows(index);
    const shared = rows.filter((r) => r.sourceId === 'shared');
    expect(shared.map((r) => r.room)).toEqual(['planet', 'essentials']);
    // Both citations lead to the same original report…
    expect(new Set(shared.map((r) => r.url))).toEqual(new Set(['https://example.org/shared']));
    // …and every row on the page keeps its own anchor.
    expect(new Set(rows.map((r) => r.anchor)).size).toBe(rows.length);
    expect(index.groups[1].entries[0].citedBy[0].exhibitId).toBe('essentials-future-a');
  });
});

function asRoom(gallery: Gallery, id: Gallery['id']): Gallery {
  const relabel = <T extends { id: string; galleryId: Gallery['id'] }>(e: T): T => ({
    ...e,
    id: e.id.replace(/^planet-/, `${id}-`),
    galleryId: id,
  });
  return {
    ...gallery,
    id,
    title: `Room ${id}`,
    past: relabel(gallery.past),
    present: relabel(gallery.present),
    future: {
      a: { ...gallery.future.a, exhibit: relabel(gallery.future.a.exhibit) },
      b: { ...gallery.future.b, exhibit: relabel(gallery.future.b.exhibit) },
      c: { ...gallery.future.c, exhibit: relabel(gallery.future.c.exhibit) },
    },
  };
}

/** The rows the Sources page renders, with the anchor each one gets. */
function allRows(index: ReturnType<typeof buildSourceIndex>) {
  return [
    ...index.groups.flatMap((g) =>
      g.entries.map((e) => ({
        room: g.galleryId as string,
        sourceId: e.source.id,
        url: e.source.url,
        anchor: sourceAnchor(g.galleryId, e.source.id),
      })),
    ),
    ...index.uncited.map((s) => ({
      room: OTHER_ROOM as string,
      sourceId: s.id,
      url: s.url,
      anchor: sourceAnchor(OTHER_ROOM, s.id),
    })),
  ];
}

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

  it('gives every rendered row a unique anchor', () => {
    const anchors = allRows(index).map((r) => r.anchor);
    expect(new Set(anchors).size).toBe(anchors.length);
  });

  it('covers every exhibit of every published gallery', () => {
    for (const g of PUBLISHED_GALLERIES) expect(galleryExhibits(g)).toHaveLength(5);
  });

  it('lists all six galleries as rooms, in museum order', () => {
    expect(index.groups.map((g) => g.galleryId)).toEqual([...GALLERY_IDS]);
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
