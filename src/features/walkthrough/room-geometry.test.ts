import { describe, expect, it } from 'vitest';
import {
  CEILING_CLEARANCE,
  DOOR_WIDTH,
  FLOOR_MARGIN,
  clampToFloor,
  doorFrame,
  doorStop,
  entrance,
  exhibitStop,
  floorStop,
  orbitLimits,
  roomDoors,
  wallMount,
} from './room-geometry';

const size = { width: 12, depth: 16, height: 4.5 };

describe('room geometry', () => {
  it('clamps floor points to just inside the walls', () => {
    expect(clampToFloor(size, [9, -20])).toEqual([6 - FLOOR_MARGIN, -8 + FLOOR_MARGIN]);
    expect(clampToFloor(size, [1, 2])).toEqual([1, 2]);
  });

  it('places default doorways a quarter of the way back along the side walls: next right, previous left', () => {
    const doors = roomDoors({ size });
    expect(doors.next).toMatchObject({ wall: 'right', x: 6, z: -4, out: [1, 0] });
    expect(doors.previous).toMatchObject({ wall: 'left', x: -6, z: -4, out: [-1, 0] });
  });

  it('places a doorway on the back wall at an offset, and walks up to it from inside', () => {
    const frame = doorFrame(size, { wall: 'back', offset: -2 });
    expect(frame).toMatchObject({ x: -2, z: -8, out: [0, -1] });
    const stop = doorStop(frame);
    expect(stop.x).toBe(-2);
    expect(stop.z).toBeGreaterThan(-8);
    expect(stop.look[2]).toBeLessThan(-8);
  });

  it('keeps a doorway clear of the corners', () => {
    const frame = doorFrame(size, { wall: 'left', offset: 50 });
    expect(frame.z + DOOR_WIDTH / 2).toBeLessThan(size.depth / 2);
  });

  it('starts the visitor near the front, under the establishing camera', () => {
    const { visitor, camera, target } = entrance(size);
    expect(visitor[1]).toBeGreaterThan(0);
    expect(camera[2]).toBeGreaterThan(visitor[1]);
    expect(camera[1]).toBeLessThan(size.height);
    expect(target[2]).toBeLessThan(visitor[1]);
  });

  it('keeps the orbiting entrance camera under the ceiling and inside the walls', () => {
    for (const room of [size, { width: 6, depth: 6, height: 3.2 }, { width: 30, depth: 40, height: 9 }]) {
      const start = entrance(room);
      const limits = orbitLimits(room, start);
      const [, , cameraZ] = start.camera;
      const radius = Math.hypot(...start.camera.map((value, axis) => value - start.target[axis]));
      expect(limits.minPolarAngle).toBeLessThanOrEqual(limits.maxPolarAngle);
      // Highest point of the orbit, and widest sideways swing.
      const top = start.target[1] + radius * Math.cos(limits.minPolarAngle);
      const side = radius * Math.sin(limits.maxPolarAngle) * Math.sin(limits.maxAzimuthAngle);
      expect(top).toBeLessThanOrEqual(room.height - CEILING_CLEARANCE + 1e-9);
      expect(side).toBeLessThanOrEqual(room.width / 2);
      expect(cameraZ).toBeLessThan(room.depth / 2);
    }
  });

  it('stands the default viewing distance from an exhibit, toward the entrance', () => {
    const stop = exhibitStop(size, { id: 'earth', title: 'Earth', description: '', look: [0, 2, -4] });
    expect(stop.x).toBeCloseTo(0);
    expect(stop.z).toBeCloseTo(-4 + 2.2);
    expect(stop.look).toEqual([0, 2, -4]);
  });

  it('honours an explicit stand point and a longer viewing distance, but never outside the room', () => {
    expect(exhibitStop(size, { id: 'a', title: 'A', description: '', look: [0, 2, 0], stand: [20, 0] }).x)
      .toBe(6 - FLOOR_MARGIN);
    const far = exhibitStop(size, { id: 'b', title: 'B', description: '', look: [0, 3, -6], distance: 5 });
    expect(far.z).toBeCloseTo(-1);
  });

  it('hangs objects on any wall facing into the room', () => {
    const facing = (yaw: number) => [Math.sin(yaw), Math.cos(yaw)].map((value) => Math.round(value));
    const left = wallMount(size, 'left', { along: -3, height: 2 });
    expect(left.position).toEqual([-6 + 0.02, 2, -3]);
    expect(facing(left.rotation[1])).toEqual([1, 0]);
    const back = wallMount(size, 'back', { along: 1.5 });
    expect(back.position).toEqual([1.5, 1.6, -8 + 0.02]);
    expect(facing(back.rotation[1])).toEqual([0, 1]);
    expect(facing(wallMount(size, 'right').rotation[1])).toEqual([-1, 0]);
    expect(facing(wallMount(size, 'front').rotation[1])).toEqual([0, -1]);
  });

  it('faces the direction of travel after a floor walk', () => {
    const stop = floorStop(size, [0, 4], [3, 4]);
    expect(stop).toMatchObject({ x: 3, z: 4 });
    expect(stop.look[0]).toBeGreaterThan(3);
    expect(stop.look[2]).toBeCloseTo(4);
  });
});
