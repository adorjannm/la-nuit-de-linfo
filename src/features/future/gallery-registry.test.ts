import { describe, expect, it } from 'vitest';
import { essentialsGallery } from '@/content/galleries/essentials';
import { planetGallery } from '@/content/galleries/planet';
import { GALLERY_IDS, STRATEGY_IDS } from '@/domain/constants';
import { DEMO_GALLERY_IDS, HALL_GALLERIES, USES_DEMO_CONTENT } from './gallery-registry';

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

  it('uses published content over demo content', () => {
    expect(HALL_GALLERIES.planet).toBe(planetGallery);
    expect(DEMO_GALLERY_IDS).not.toContain('planet');
    expect(HALL_GALLERIES.essentials).toBe(essentialsGallery);
    expect(DEMO_GALLERY_IDS).not.toContain('essentials');
  });

  it('flags demo content only while some gallery is unpublished', () => {
    expect(USES_DEMO_CONTENT).toBe(DEMO_GALLERY_IDS.length > 0);
    for (const id of DEMO_GALLERY_IDS) {
      expect(HALL_GALLERIES[id].description).toMatch(/^\[Demo\]/);
    }
  });
});
