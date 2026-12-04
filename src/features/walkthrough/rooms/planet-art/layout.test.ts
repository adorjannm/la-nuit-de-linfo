import { describe, expect, it } from 'vitest';
import { PLANET_REFLECTION, planetExhibits } from '@/content/exhibits/planet';
import { ROOM_INFO } from '../chain';
import {
  CENTRE,
  EARTH_RADIUS,
  GAIA_CONSOLE,
  PLANET_SIZE,
  ROTUNDA_RADIUS,
  STATIONS,
  angleAt,
  finAngles,
  focusAt,
  isOpening,
} from './layout';

const halfWidth = PLANET_SIZE.width / 2;
const halfDepth = PLANET_SIZE.depth / 2;

describe('Earth Observatory floor plan', () => {
  it('places the four exhibits, in order, as the four stations', () => {
    expect(STATIONS.map((station) => station.id)).toEqual(planetExhibits.map((exhibit) => exhibit.id));
    expect(STATIONS).toHaveLength(4);
  });

  it('keeps every viewing point on the floor, clear of the walls', () => {
    for (const { id, stand } of STATIONS) {
      expect(Math.abs(stand[0]), id).toBeLessThan(halfWidth - 1);
      expect(Math.abs(stand[1]), id).toBeLessThan(halfDepth - 1);
    }
  });

  it('puts each station between its visitor and the Earth', () => {
    for (const { id, x, z, stand } of STATIONS) {
      const toStation = Math.hypot(x - CENTRE[0], z - CENTRE[1]);
      const toVisitor = Math.hypot(stand[0] - CENTRE[0], stand[1] - CENTRE[1]);
      expect(toStation, id).toBeGreaterThan(EARTH_RADIUS + 2);
      expect(toVisitor, id).toBeGreaterThan(toStation);
    }
  });

  it('knows which station a visitor attends from where they stand', () => {
    for (const { id, stand } of STATIONS) expect(focusAt(stand[0], stand[1])).toBe(id);
    expect(focusAt(GAIA_CONSOLE[0], GAIA_CONSOLE[1] + 2)).toBe('gaia');
  });

  it('attends nothing at the entrance or beside the Earth', () => {
    expect(focusAt(0, halfDepth - 1.5)).toBeNull();
    expect(focusAt(CENTRE[0] + EARTH_RADIUS + 1, CENTRE[1])).toBeNull();
  });

  it('leaves the colonnade open at the entrance, the doorways and every viewing point', () => {
    expect(isOpening(180)).toBe(true);
    for (const { id, stand } of STATIONS) expect(isOpening(angleAt(stand[0], stand[1])), id).toBe(true);
    // Doorways sit on the side walls at z = -3.5.
    expect(isOpening(angleAt(-halfWidth, -3.5))).toBe(true);
    expect(isOpening(angleAt(halfWidth, -3.5))).toBe(true);
    const fins = finAngles();
    expect(fins.length).toBeGreaterThan(20);
    for (const degrees of fins) expect(isOpening(degrees)).toBe(false);
  });

  it('fits the colonnade inside the room', () => {
    expect(CENTRE[1] - ROTUNDA_RADIUS).toBeGreaterThan(-halfDepth);
    expect(ROTUNDA_RADIUS).toBeLessThan(halfWidth);
  });

  it('introduces the gallery with its reflection', () => {
    expect(ROOM_INFO.planet.description).toContain('Earth Observatory');
    expect(ROOM_INFO.planet.description).toContain(PLANET_REFLECTION);
  });
});
