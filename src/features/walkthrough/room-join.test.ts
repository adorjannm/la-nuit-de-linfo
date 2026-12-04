import { describe, expect, it } from 'vitest';
import {
  DOORWAY_GAP,
  applyPlacement,
  arrivalStop,
  doorFrame,
  doorwayPath,
  invertPlacement,
  joinRooms,
  rotatePoint,
  type DoorFrame,
  type Point,
} from './room-geometry';
import type { RoomSize, Wall } from './rooms/types';

const roomA: RoomSize = { width: 13, depth: 14, height: 4.6 };
const roomB: RoomSize = { width: 18, depth: 20, height: 7 };
const WALLS: Wall[] = ['left', 'right', 'back', 'front'];

function expectPoint(actual: Point, expected: Point) {
  expect(actual[0]).toBeCloseTo(expected[0], 9);
  expect(actual[1]).toBeCloseTo(expected[1], 9);
}

function corners({ width, depth }: RoomSize): Point[] {
  return [[-width / 2, -depth / 2], [width / 2, -depth / 2], [-width / 2, depth / 2], [width / 2, depth / 2]];
}

describe('joining rooms at a doorway', () => {
  for (const wallA of WALLS) {
    for (const wallB of WALLS) {
      it(`joins a ${wallA} doorway to a ${wallB} doorway`, () => {
        const a: DoorFrame = doorFrame(roomA, { wall: wallA, offset: 1 });
        const b: DoorFrame = doorFrame(roomB, { wall: wallB, offset: -2 });
        const join = joinRooms(a, b);

        // B's doorway faces back toward A, one passage beyond A's doorway.
        expectPoint(rotatePoint(join, b.out), [-a.out[0], -a.out[1]]);
        expectPoint(applyPlacement(join, [b.x, b.z]), [a.x + a.out[0] * DOORWAY_GAP, a.z + a.out[1] * DOORWAY_GAP]);

        // All of B lies beyond A's doorway wall, so the two rooms never overlap.
        for (const corner of corners(roomB)) {
          const [x, z] = applyPlacement(join, corner);
          expect((x - a.x) * a.out[0] + (z - a.z) * a.out[1]).toBeGreaterThanOrEqual(DOORWAY_GAP - 1e-9);
        }

        // Rebasing undoes the placement exactly.
        const inverse = invertPlacement(join);
        for (const point of [[0, 0], [3, -4], [b.x, b.z]] as Point[]) {
          expectPoint(applyPlacement(inverse, applyPlacement(join, point)), point);
        }
      });
    }
  }

  it('walks lined up through the doorway and stops just inside the next room, facing in', () => {
    const a = doorFrame(roomA, { wall: 'right' });
    const b = doorFrame(roomB, { wall: 'left' });
    const join = joinRooms(a, b);
    const path = doorwayPath([0, 3], a, join, b);

    expect(path[0]).toEqual([0, 3]);
    // In front of A's doorway, then through it.
    expect(path[1][1]).toBeCloseTo(a.z);
    expect(path[1][0]).toBeLessThan(a.x);
    expect(path[2]).toEqual([a.x, a.z]);
    // Ends at B's arrival stop, 1.6 m inside B, in A's space.
    const arrival = arrivalStop(b);
    expectPoint(path.at(-1) as Point, applyPlacement(join, [arrival.x, arrival.z]));
    expect((path.at(-1) as Point)[0]).toBeCloseTo(a.x + DOORWAY_GAP + 1.6);
  });

  it('skips the approach point when the visitor already stands in front of the doorway', () => {
    const a = doorFrame(roomA, { wall: 'right' });
    const b = doorFrame(roomB, { wall: 'left' });
    const path = doorwayPath([a.x - 0.5, a.z], a, joinRooms(a, b), b);
    expect(path[1]).toEqual([a.x, a.z]);
  });
});
