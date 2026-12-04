import type { RoomDefinition } from './types';

/*
 * The Planet room: an empty canvas. Change its size, move its doorways, and put anything
 * inside PlanetContents. Its name, colour and place in the chain are in ./chain.ts.
 * See ./README.md for room space, <Exhibit> and animation.
 */

function PlanetContents() {
  return null;
}

export const planetRoom: RoomDefinition = {
  size: { width: 13, depth: 14, height: 4.6 },
  exhibits: [],
  Contents: PlanetContents,
};
