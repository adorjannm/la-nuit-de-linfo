import { describe, expect, it } from 'vitest';
import { GALLERY_IDS } from '@/domain/constants';
import { validateTimeline } from '@/domain/timeline';
import { DEMO_TIMELINE_IDS, TIMELINES, USES_DEMO_TIMELINES } from './timeline-registry';

describe('timeline registry', () => {
  it.each(GALLERY_IDS)('%s has a valid timeline of 3 past items and 1 present item', (id) => {
    expect(validateTimeline(TIMELINES[id], id)).toEqual([]);
  });

  it('uses item IDs that are unique across the museum', () => {
    const ids = GALLERY_IDS.flatMap((id) => TIMELINES[id].items.map((item) => item.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('labels every demo text while demo timelines are in use', () => {
    expect(USES_DEMO_TIMELINES).toBe(DEMO_TIMELINE_IDS.length > 0);
    for (const id of DEMO_TIMELINE_IDS) {
      const timeline = TIMELINES[id];
      expect(timeline.original2046).toMatch(/^\[Demo\]/);
      for (const item of timeline.items) expect(item.withoutIt2046).toMatch(/^\[Demo\]/);
    }
  });
});
