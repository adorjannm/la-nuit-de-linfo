import type { RoomId } from './rooms/chain';

/*
 * Which neighbouring rooms are mounted, hidden, beside the current room, and which of them have
 * their shaders compiled. A doorway walk only shows a compiled room, so it never waits on the GPU
 * mid-walk. Pure, so the bookkeeping can be tested without a scene.
 */

export interface Preparation {
  /** The current room. */
  room: RoomId;
  mounted: readonly RoomId[];
  compiled: readonly RoomId[];
}

export function startPreparation(room: RoomId): Preparation {
  return { room, mounted: [], compiled: [] };
}

/**
 * The preparation for `room`, whose neighbours are `besides`, with a doorway walk toward `wanted`
 * if there is one. Returns `current` itself when nothing changes.
 *
 * - On a room change, the rooms beside the new room stay; the room just left joins them, and as
 *   it was drawn, its shaders count as compiled.
 * - A wanted room not mounted yet is mounted at once.
 */
export function updatePreparation(
  current: Preparation,
  room: RoomId,
  besides: readonly RoomId[],
  wanted: RoomId | null,
): Preparation {
  let next = current;
  if (next.room !== room) {
    const beside = (id: RoomId) => besides.includes(id);
    next = {
      room,
      mounted: [...new Set([next.room, ...next.mounted])].filter(beside),
      compiled: [...new Set([next.room, ...next.compiled])].filter(beside),
    };
  }
  if (wanted && besides.includes(wanted) && !next.mounted.includes(wanted)) {
    next = { ...next, mounted: [...next.mounted, wanted] };
  }
  return next;
}

/** Records a mounted room as `mounted`, if it still sits beside the current room. */
export function mountRoom(current: Preparation, room: RoomId, id: RoomId): Preparation {
  return current.room === room && !current.mounted.includes(id)
    ? { ...current, mounted: [...current.mounted, id] }
    : current;
}

/** Records a room's shaders as compiled. */
export function compiledRoom(current: Preparation, id: RoomId): Preparation {
  return current.compiled.includes(id) ? current : { ...current, compiled: [...current.compiled, id] };
}
