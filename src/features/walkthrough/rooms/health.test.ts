import { describe, expect, it } from 'vitest';
import { healthExhibits, healthPipeline, healthReflection } from '@/content/exhibits/health';
import { exhibitStop } from '../room-geometry';
import { healthRoom } from './health';

describe('Health room', () => {
  const exhibits = healthRoom.exhibits ?? [];

  it('lists H1–H4 by their shared IDs, then the pipeline and the closing reflection', () => {
    expect(exhibits.map((exhibit) => exhibit.id)).toEqual(['H1', 'H2', 'H3', 'H4', healthPipeline.id, 'health-reflection']);
  });

  it('takes every exhibit title and text from the content file', () => {
    for (const content of healthExhibits) {
      const placed = exhibits.find((exhibit) => exhibit.id === content.id);
      expect(placed?.title).toBe(content.title);
      expect(placed?.description).toBe(content.summary);
    }
    expect(exhibits.at(-1)?.description).toBe(healthReflection);
  });

  it('gives the pipeline a full text alternative naming all five stages', () => {
    const pipeline = exhibits.find((exhibit) => exhibit.id === healthPipeline.id);
    for (const stage of healthPipeline.stages) expect(pipeline?.description).toContain(stage.title);
  });

  it('places every viewing point inside the room and every stand on the floor', () => {
    const { width, depth, height } = healthRoom.size;
    for (const exhibit of exhibits) {
      const [x, y, z] = exhibit.look;
      expect(Math.abs(x), exhibit.id).toBeLessThanOrEqual(width / 2);
      expect(y, exhibit.id).toBeGreaterThan(0);
      expect(y, exhibit.id).toBeLessThan(height);
      expect(Math.abs(z), exhibit.id).toBeLessThanOrEqual(depth / 2);
      const stop = exhibitStop(healthRoom.size, exhibit);
      expect(Math.abs(stop.x), exhibit.id).toBeLessThan(width / 2);
      expect(Math.abs(stop.z), exhibit.id).toBeLessThan(depth / 2);
    }
  });

  it('keeps the front quarter of the room clear for the entrance', () => {
    const frontQuarter = healthRoom.size.depth / 4;
    for (const exhibit of exhibits) expect(exhibit.look[2], exhibit.id).toBeLessThan(frontQuarter);
  });
});
