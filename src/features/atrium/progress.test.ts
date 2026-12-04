import { describe, expect, it } from 'vitest';
import { GALLERY_IDS } from '@/domain/constants';
import { createInitialGalleries } from '@/domain/visitor';
import type { GalleryProgress } from '@/domain/types';
import { GALLERY_DIRECTORY } from './gallery-directory';
import { getGalleryStatus, getNextTourGallery } from './progress';

const complete: GalleryProgress = {
  visited: ['past', 'present', 'future'],
  strategy: 'b',
  investment: 0,
};

describe('getGalleryStatus', () => {
  it('is not started with no visits and no strategy', () => {
    expect(getGalleryStatus({ visited: [], strategy: null, investment: 0 })).toBe('not-started');
  });

  it('is in progress after one exhibit; a leftover strategy alone does not start it', () => {
    expect(getGalleryStatus({ visited: ['past'], strategy: null, investment: 0 })).toBe(
      'in-progress',
    );
    expect(getGalleryStatus({ visited: [], strategy: 'a', investment: 0 })).toBe('not-started');
  });

  it('ignores investment: credits alone do not start a gallery', () => {
    expect(getGalleryStatus({ visited: [], strategy: null, investment: 20 })).toBe('not-started');
  });

  it('is complete with three stations and a strategy, even with zero credits', () => {
    expect(getGalleryStatus(complete)).toBe('complete');
  });
});

describe('getNextTourGallery', () => {
  it('starts with the first gallery', () => {
    expect(getNextTourGallery({ galleries: createInitialGalleries() })).toBe('planet');
  });

  it('prefers a gallery already in progress', () => {
    const galleries = createInitialGalleries();
    galleries['beyond-earth'] = { visited: ['past'], strategy: null, investment: 0 };
    expect(getNextTourGallery({ galleries })).toBe('beyond-earth');
  });

  it('skips completed galleries', () => {
    const galleries = createInitialGalleries();
    galleries.planet = complete;
    expect(getNextTourGallery({ galleries })).toBe('human-body');
  });

  it('returns null when all six are complete', () => {
    const galleries = createInitialGalleries();
    for (const id of GALLERY_IDS) galleries[id] = complete;
    expect(getNextTourGallery({ galleries })).toBeNull();
  });
});

describe('GALLERY_DIRECTORY', () => {
  it('lists every gallery once, in museum order, with a name', () => {
    expect(GALLERY_DIRECTORY.map((entry) => entry.id)).toEqual([...GALLERY_IDS]);
    for (const entry of GALLERY_DIRECTORY) expect(entry.name.length).toBeGreaterThan(0);
  });
});
