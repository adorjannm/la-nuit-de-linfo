import type { RoomDefinition } from './types';

/*
 * The Culture room: an empty canvas. Change its size, move its doorways, and put anything
 * inside CultureContents. Its name, colour and place in the chain are in ./chain.ts.
 * See ./README.md for room space, <Exhibit> and animation.
 */

function CultureContents() {
  return null;
}

export const cultureRoom: RoomDefinition = {
  size: { width: 13, depth: 14, height: 4.6 },
  exhibits: [],
  Contents: CultureContents,
};
