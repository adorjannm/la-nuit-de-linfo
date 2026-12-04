'use client';

import type { ComponentType } from 'react';
import type { RoomId, RoomProps } from '../contracts';
import { EntranceRoom } from './entrance';
import { HallRoom } from './hall';
import { ShopRoom } from './shop';
import { TopicRoom } from './topic-room';

/** One component per room, drawn in room-local coordinates. The engine places and mounts them. */
export const ROOMS: Record<RoomId, ComponentType<RoomProps>> = {
  entrance: EntranceRoom,
  planet: TopicRoom,
  society: TopicRoom,
  health: TopicRoom,
  technology: TopicRoom,
  culture: TopicRoom,
  exploration: TopicRoom,
  sports: TopicRoom,
  hall: HallRoom,
  shop: ShopRoom,
};
