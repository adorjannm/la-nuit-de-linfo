import { describe, expect, it } from 'vitest';
import { cultureExhibits } from '@/content/exhibits/culture';
import { cultureSupporting } from '@/content/exhibits/culture-supporting';
import { doorFrame, entrance } from '../../room-geometry';
import { cultureRoom } from '../culture';
import type { Vec3 } from '../types';
import { CORE_CENTER, CULTURE_DOORS, CULTURE_SIZE, CULTURE_SUPPORTING_PLACES, CULTURE_ZONES, facedZone } from './layout';

const { width, depth } = CULTURE_SIZE;
const frontQuarter = depth / 4;

function inside([x, z]: [number, number], margin = 0.5) {
  return Math.abs(x) <= width / 2 - margin && Math.abs(z) <= depth / 2 - margin;
}

function unit([x, y, z]: Vec3): Vec3 {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

describe('Culture room layout', () => {
  it('has one zone per culture exhibit and a place per supporting installation', () => {
    expect(CULTURE_ZONES.map((z) => z.id)).toEqual(cultureExhibits.map((e) => e.id));
    expect(CULTURE_SUPPORTING_PLACES.map((p) => p.id)).toEqual(cultureSupporting.map((s) => s.id));
  });

  it('lists every exhibit and installation in the room, with summaries as descriptions', () => {
    const listed = cultureRoom.exhibits ?? [];
    expect(listed.map((e) => e.id)).toEqual([...cultureExhibits.map((e) => e.id), ...cultureSupporting.map((s) => s.id)]);
    for (const exhibit of cultureExhibits) {
      expect(listed.find((e) => e.id === exhibit.id)?.description).toBe(exhibit.summary);
    }
  });

  it('keeps every piece and viewing point inside the walls and behind the front quarter', () => {
    for (const zone of CULTURE_ZONES) {
      expect(inside(zone.floor, 1), zone.id).toBe(true);
      expect(inside(zone.stand), zone.id).toBe(true);
      expect(zone.floor[1], zone.id).toBeLessThan(frontQuarter);
    }
    for (const place of CULTURE_SUPPORTING_PLACES) {
      expect(inside(place.floor), place.id).toBe(true);
      expect(place.floor[1], place.id).toBeLessThan(frontQuarter);
    }
    const [, startZ] = entrance(CULTURE_SIZE).visitor;
    expect(startZ).toBeGreaterThan(frontQuarter);
  });

  it('keeps the doorways clear of the centrepieces', () => {
    for (const placement of Object.values(CULTURE_DOORS)) {
      const door = doorFrame(CULTURE_SIZE, placement);
      for (const zone of CULTURE_ZONES) {
        expect(Math.hypot(zone.floor[0] - door.x, zone.floor[1] - door.z), zone.id).toBeGreaterThan(2.5);
      }
    }
  });

  it('hangs the Memory Core above head height', () => {
    expect(CORE_CENTER[1]).toBeGreaterThan(3.5);
    expect(CORE_CENTER[1]).toBeLessThan(CULTURE_SIZE.height - 1.5);
  });
});

describe('facedZone', () => {
  it('finds the zone a visitor looks at from its viewing point', () => {
    for (const zone of CULTURE_ZONES) {
      const eye: Vec3 = [zone.stand[0], 1.56, zone.stand[1]];
      const forward = unit([zone.look[0] - eye[0], zone.look[1] - eye[1], zone.look[2] - eye[2]]);
      expect(facedZone(eye, forward)).toBe(zone.id);
    }
  });

  it('finds no zone when looking at the back wall from the entrance or at the ceiling', () => {
    expect(facedZone([0, 1.56, 6.8], [0, 0, -1])).toBeNull();
    expect(facedZone([0, 1.56, 0], [0, 1, 0])).toBeNull();
  });
});
