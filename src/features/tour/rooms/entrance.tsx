'use client';

import type { RoomProps } from '../contracts';
import { RoomShell } from '../kit/room-shell';
import { HOLOGRAM_CENTER } from '../layout';
import { EntranceHologram } from './entrance/hologram';
import { Lobby } from './entrance/lobby';

/** The night lobby: a quiet reception, and one tall hologram that explains the museum. */
export function EntranceRoom(props: RoomProps) {
  const [cx, cz] = HOLOGRAM_CENTER;
  return (
    <group>
      <RoomShell {...props} />
      <Lobby {...props} />
      <group position={[cx, 0, cz]}>
        <EntranceHologram {...props} />
      </group>
    </group>
  );
}
