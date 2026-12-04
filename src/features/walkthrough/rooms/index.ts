import type { RoomId } from './chain';
import { chamberRoom } from './chamber';
import { cultureRoom } from './culture';
import { explorationRoom } from './exploration';
import { healthRoom } from './health';
import { planetRoom } from './planet';
import { societyRoom } from './society';
import { technologyRoom } from './technology';
import type { RoomDefinition } from './types';

/** Every room's composition. Client-only: room files may hold any 3D code. */
export const ROOMS: Record<RoomId, RoomDefinition> = {
  planet: planetRoom,
  society: societyRoom,
  health: healthRoom,
  technology: technologyRoom,
  culture: cultureRoom,
  exploration: explorationRoom,
  chamber: chamberRoom,
};
