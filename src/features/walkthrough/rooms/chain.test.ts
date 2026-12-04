import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/domain/constants';
import {
  FIRST_ROOM_HREF,
  ROOM_IDS,
  ROOM_INFO,
  doorwayBack,
  isGalleryRoom,
  isRoomId,
  neighbourRoom,
  neighbours,
  roomRoute,
} from './chain';
import { ROOMS } from './index';

describe('room chain', () => {
  it('visits the six rooms in the agreed order', () => {
    expect(ROOM_IDS).toEqual(['planet', 'society', 'health', 'technology', 'culture', 'exploration', 'chamber']);
    expect(Object.keys(ROOM_INFO).sort()).toEqual([...ROOM_IDS].sort());
    expect(Object.keys(ROOMS).sort()).toEqual([...ROOM_IDS].sort());
  });

  it('links each room to its neighbours, from the entrance through the Decision Chamber to the Hall', () => {
    expect(FIRST_ROOM_HREF).toBe('/rooms/planet/');
    expect(neighbours('planet').previous).toMatchObject({ href: ROUTES.entrance, name: 'The Entrance' });
    expect(neighbours('planet').next.href).toBe('/rooms/society/');
    expect(neighbours('society').previous).toMatchObject({ href: '/rooms/planet/', name: 'Planet' });
    expect(neighbours('exploration').previous.href).toBe(roomRoute('culture'));
    expect(neighbours('exploration').next).toMatchObject({ href: '/rooms/chamber/', name: 'Decision Chamber' });
    expect(neighbours('chamber').previous.href).toBe(roomRoute('exploration'));
    expect(neighbours('chamber').next).toMatchObject({ href: ROUTES.future, name: 'Hall of Tomorrow' });
    expect(isGalleryRoom('exploration')).toBe(true);
    expect(isGalleryRoom('chamber')).toBe(false);
  });

  it('names the walkable room beyond each doorway and the doorway leading back', () => {
    expect(neighbourRoom('planet', 'next')).toBe('society');
    expect(neighbourRoom('planet', 'previous')).toBeNull();
    expect(neighbourRoom('exploration', 'next')).toBe('chamber');
    expect(neighbourRoom('chamber', 'next')).toBeNull();
    expect(doorwayBack('planet', 'society')).toBe('previous');
    expect(doorwayBack('society', 'planet')).toBe('next');
    expect(doorwayBack('planet', 'health')).toBeNull();
  });

  it('recognises only rooms in the chain', () => {
    expect(isRoomId('health')).toBe(true);
    expect(isRoomId('essentials')).toBe(false);
  });

  it('gives every room a walkable size', () => {
    for (const id of ROOM_IDS) {
      const { width, depth, height } = ROOMS[id].size;
      expect(width, id).toBeGreaterThanOrEqual(6);
      expect(depth, id).toBeGreaterThanOrEqual(6);
      expect(height, id).toBeGreaterThanOrEqual(3.2);
    }
  });

  it('gives every exhibit a unique id within its room', () => {
    for (const id of ROOM_IDS) {
      const ids = (ROOMS[id].exhibits ?? []).map((exhibit) => exhibit.id);
      expect(new Set(ids).size, id).toBe(ids.length);
    }
  });
});
