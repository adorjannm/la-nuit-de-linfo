import { describe, expect, it } from 'vitest';
import { canEnterHall } from '@/domain/completion';
import { FUTURE_COMBINATIONS, GALLERY_IDS } from '@/domain/constants';
import { buildLetter, LETTER_CAVEAT, LETTER_CLOSING, LETTER_SALUTATION } from '@/domain/letter';
import {
  countValidErasures,
  decodeFutureKey,
  getFutureKey,
  getMissingErasures,
  getOriginalFuture,
  getValidErasures,
  getVisitorFuture,
  isItemOfGallery,
  isSelectionComplete,
  selectionFromFutureKey,
  validateTimeline,
} from '@/domain/timeline';
import type { GalleryTimeline } from '@/domain/types';
import { createInitialVisitorState } from '@/domain/visitor';
import { eraseAll, fakeTimeline, fakeTimelines } from '../fixtures/timelines';

const timelines = fakeTimelines();

describe('validateTimeline', () => {
  it('accepts a timeline of three past items then one present item', () => {
    expect(validateTimeline(fakeTimeline('planet'), 'planet')).toEqual([]);
  });

  it('reports wrong count, order, gallery, duplicate IDs and empty texts', () => {
    const t = fakeTimeline('planet');
    const broken = {
      ...t,
      items: [
        { ...t.items[0], period: 'present' },
        { ...t.items[1], id: t.items[0].id },
        { ...t.items[2], galleryId: 'essentials', cost: ' ' },
      ],
      original2046: '',
    } as unknown as GalleryTimeline;
    const problems = validateTimeline(broken, 'essentials');
    expect(problems).toEqual(
      expect.arrayContaining([
        'planet: registered under essentials',
        'planet: expected 4 items, found 3',
        'planet: item 1 must be past',
        'planet: duplicate item ID planet-item-1',
        'planet: item planet-item-3 belongs to essentials',
        'planet: item planet-item-3 has no cost',
        'planet: missing original2046',
      ]),
    );
  });
});

describe('erasure selection', () => {
  it('accepts only items of their own gallery', () => {
    expect(isItemOfGallery(timelines.planet, 'planet-item-2')).toBe(true);
    expect(isItemOfGallery(timelines.planet, 'essentials-item-2')).toBe(false);
    expect(isItemOfGallery(undefined, 'planet-item-2')).toBe(false);
  });

  it('treats foreign or unknown items as no erasure', () => {
    const selection = { planet: 'essentials-item-1', essentials: 'essentials-item-3', 'human-body': 'nope' };
    expect(Object.keys(getValidErasures(selection, timelines))).toEqual(['essentials']);
    expect(countValidErasures(selection, timelines)).toBe(1);
    expect(getMissingErasures(selection, timelines)).toEqual(GALLERY_IDS.filter((id) => id !== 'essentials'));
  });

  it('is complete only with six valid erasures', () => {
    const selection = eraseAll(2);
    expect(isSelectionComplete(selection, timelines)).toBe(true);
    expect(isSelectionComplete({ ...selection, planet: undefined }, timelines)).toBe(false);
    expect(isSelectionComplete(selection, { ...timelines, essentials: undefined })).toBe(false);
  });
});

describe('future key', () => {
  it('is null while the selection is incomplete', () => {
    expect(getFutureKey({ planet: 'planet-item-1' }, timelines)).toBeNull();
  });

  it('maps the first and last combinations to 0 and 4,095', () => {
    expect(FUTURE_COMBINATIONS).toBe(4096);
    expect(getFutureKey(eraseAll(1), timelines)).toBe(0);
    expect(getFutureKey(eraseAll(4), timelines)).toBe(FUTURE_COMBINATIONS - 1);
  });

  it('round-trips every one of the 4,096 combinations', () => {
    const seen = new Set<number>();
    for (let key = 0; key < FUTURE_COMBINATIONS; key++) {
      const selection = selectionFromFutureKey(key, timelines);
      expect(selection).not.toBeNull();
      const again = getFutureKey(selection!, timelines);
      expect(again).toBe(key);
      seen.add(again!);
    }
    expect(seen.size).toBe(FUTURE_COMBINATIONS);
  });

  it('rejects keys outside 0–4,095', () => {
    for (const key of [-1, FUTURE_COMBINATIONS, 1.5, Number.NaN]) expect(decodeFutureKey(key)).toBeNull();
  });
});

describe('getVisitorFuture', () => {
  it('describes each gallery without its erased item, in Hall order', () => {
    const selection = { ...eraseAll(1), planet: 'planet-item-3' };
    const future = getVisitorFuture(selection, timelines);
    expect(future?.map((f) => f.galleryId)).toEqual([...GALLERY_IDS]);
    expect(future?.[0]).toMatchObject({
      galleryId: 'planet',
      description: 'Test planet without item 3.',
      original: 'Test planet original 2046.',
    });
    expect(future?.[0]?.erased.id).toBe('planet-item-3');
  });

  it('is deterministic: the same choices give the same future', () => {
    expect(getVisitorFuture(eraseAll(2), timelines)).toEqual(getVisitorFuture(eraseAll(2), timelines));
  });

  it('is null until six valid erasures exist', () => {
    expect(getVisitorFuture({ planet: 'planet-item-1' }, timelines)).toBeNull();
  });

  it("lists AURA's original 2046 with nothing erased", () => {
    expect(getOriginalFuture(timelines).map((f) => f.description)).toEqual(
      GALLERY_IDS.map((id) => `Test ${id} original 2046.`),
    );
  });
});

describe('canEnterHall', () => {
  it('needs visited galleries, a confirmation and valid items', () => {
    const s = createInitialVisitorState();
    for (const id of GALLERY_IDS) s.galleries[id].visited = ['past', 'present'];
    s.erasures = eraseAll(3);
    expect(canEnterHall(s, timelines)).toBe(false);
    s.erasuresConfirmed = true;
    expect(canEnterHall(s, timelines)).toBe(true);
    s.erasures.planet = 'planet-item-9';
    expect(canEnterHall(s, timelines)).toBe(false);
  });
});

describe('buildLetter', () => {
  const future = getVisitorFuture(eraseAll(2), timelines)!;

  it('uses the fixed salutation, closing and scenario caveat', () => {
    const letter = buildLetter(future);
    expect(letter.salutation).toBe(LETTER_SALUTATION);
    expect(letter.closing).toBe(LETTER_CLOSING);
    expect(letter.paragraphs.at(-1)).toBe(LETTER_CAVEAT);
  });

  it('names the erased items and writes one paragraph per gallery in Hall order', () => {
    const letter = buildLetter([...future].reverse());
    expect(letter.paragraphs).toHaveLength(GALLERY_IDS.length + 2);
    expect(letter.paragraphs[0]).toContain('erased 6 moments from history');
    for (const id of GALLERY_IDS) expect(letter.paragraphs[0]).toContain(`Test ${id} item 2`);
    expect(letter.paragraphs[1]).toBe('Without Test planet item 2 (2016): Test planet without item 2.');
    expect(letter.paragraphs.join(' ')).not.toMatch(/credit/i);
  });

  it('is deterministic and does not mutate its input', () => {
    const order = future.map((f) => f.galleryId);
    expect(buildLetter(future)).toEqual(buildLetter(future));
    expect(future.map((f) => f.galleryId)).toEqual(order);
  });

  it('is re-exported from the domain barrel', async () => {
    const barrel = await import('@/domain');
    expect(barrel.buildLetter).toBe(buildLetter);
    expect(barrel.getVisitorFuture).toBe(getVisitorFuture);
  });
});
