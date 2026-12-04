import type { RoomDefinition } from './types';

/*
 * The Technology room: an empty canvas. Change its size, move its doorways, and put anything
 * inside TechnologyContents. Its name, colour and place in the chain are in ./chain.ts.
 * See ./README.md for room space, <Exhibit> and animation.
 */

function TechnologyContents() {
  return null;
}

export const technologyRoom: RoomDefinition = {
  size: { width: 13, depth: 14, height: 4.6 },
  exhibits: [],
  Contents: TechnologyContents,
};
