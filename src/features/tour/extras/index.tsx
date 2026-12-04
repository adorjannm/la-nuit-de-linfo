'use client';

import type { RoomProps } from '../contracts';
import { RoomDevices } from './devices';
import { RoomGlitches } from './glitches';
import { RoomGuide } from './guide';

/**
 * Things that live inside the rooms but belong to a side challenge. The engine mounts this once
 * inside every mounted room's group (room-local coordinates), after the room itself.
 * Each child file has one owner; do not add logic here.
 */
export function RoomExtras(props: RoomProps) {
  return (
    <>
      <RoomGlitches {...props} />
      <RoomDevices {...props} />
      <RoomGuide {...props} />
    </>
  );
}
