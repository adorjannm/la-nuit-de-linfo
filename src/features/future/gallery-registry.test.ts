import { describe, expect, it } from 'vitest';
import { beyondEarthGallery } from '@/content/galleries/beyond-earth';
import { essentialsGallery } from '@/content/galleries/essentials';
import { humanBodyGallery } from '@/content/galleries/human-body';
import { humanMindGallery } from '@/content/galleries/human-mind';
import { livingTogetherGallery } from '@/content/galleries/living-together';
import { planetGallery } from '@/content/galleries/planet';
import { GALLERY_IDS, STRATEGY_IDS } from '@/domain/constants';
import type { Gallery, GalleryId } from '@/domain/types';
import { DEMO_GALLERY_IDS, HALL_GALLERIES, USES_DEMO_CONTENT } from './gallery-registry';

const PUBLISHED: Record<GalleryId, Gallery> = {
  planet: planetGallery,
  'human-body': humanBodyGallery,
  'human-mind': humanMindGallery,
  'beyond-earth': beyondEarthGallery,
  'living-together': livingTogetherGallery,
  essentials: essentialsGallery,
};

describe('Hall gallery registry', () => {
  it('has one consistent gallery per ID with all three strategies', () => {
    for (const id of GALLERY_IDS) {
      const gallery = HALL_GALLERIES[id];
      expect(gallery.id).toBe(id);
      for (const strategy of STRATEGY_IDS) {
        expect(gallery.future[strategy].strategyId).toBe(strategy);
      }
    }
  });

  it('reads every gallery from published content, with no demo stand-ins left', () => {
    for (const id of GALLERY_IDS) expect(HALL_GALLERIES[id], id).toBe(PUBLISHED[id]);
    expect(DEMO_GALLERY_IDS).toEqual([]);
    expect(USES_DEMO_CONTENT).toBe(false);
  });

  it('flags demo content only while some gallery is unpublished', () => {
    expect(USES_DEMO_CONTENT).toBe(DEMO_GALLERY_IDS.length > 0);
    for (const id of DEMO_GALLERY_IDS) {
      expect(HALL_GALLERIES[id].description).toMatch(/^\[Demo\]/);
    }
  });
});
