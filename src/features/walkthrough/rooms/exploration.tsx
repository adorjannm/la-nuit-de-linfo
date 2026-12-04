import type { RoomDefinition } from './types';

/*
 * The Exploration room: an empty canvas. Change its size, move its doorways, and put anything
 * inside ExplorationContents. Its name, colour and place in the chain are in ./chain.ts.
 * See ./README.md for room space, <Exhibit> and animation.
 */

function ExplorationContents() {
  return null;
}

export const explorationRoom: RoomDefinition = {
  size: { width: 13, depth: 14, height: 4.6 },
  exhibits: [],
  Contents: ExplorationContents,
};
