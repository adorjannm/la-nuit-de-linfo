import { LIGHT_SLOTS, ROOM_IDS, type LightSpec, type RoomId } from '../contracts';
import { BAYS, ROOM_LAYOUTS, isTopicRoom } from '../layout';
import { ROOM_THEMES } from '../theme';

/**
 * What the engine's light rig does in each room (room-local coordinates, at most LIGHT_SLOTS).
 * Stand-in rig: warm spots on the four bays plus two fills. Issue "Room kit & architecture"
 * owns this file and tunes it per room; keep the `ROOM_LIGHTS` export.
 */
function defaultRig(room: RoomId): LightSpec[] {
  const { depth, height } = ROOM_LAYOUTS[room].size;
  const { accent } = ROOM_THEMES[room];
  if (isTopicRoom(room)) {
    return [
      ...BAYS.map((bay): LightSpec => ({
        kind: 'spot',
        position: [bay.plinth[0] * 0.45, height - 0.6, bay.plinth[1]],
        target: [bay.plinth[0], 1.4, bay.plinth[1]],
        color: '#fff1d6',
        intensity: 220,
        angle: 0.5,
        penumbra: 0.7,
        distance: 14,
      })),
      { kind: 'point', position: [0, height - 1.2, -depth / 2], color: '#ffe9c8', intensity: 40, distance: 30 },
      { kind: 'point', position: [0, 2.6, -depth + 1.5], color: accent, intensity: 30, distance: 12 },
    ];
  }
  return [
    { kind: 'point', position: [0, height - 1.2, -depth / 2], color: '#fff1d6', intensity: 120, distance: 40 },
    { kind: 'point', position: [0, 3, -depth / 2], color: accent, intensity: 40, distance: 16 },
  ];
}

/** Keeps a rig within the engine's slots: the first LIGHT_SLOTS.spot spots and LIGHT_SLOTS.point points. */
export function fitRig(specs: LightSpec[]): LightSpec[] {
  return [
    ...specs.filter((spec) => spec.kind === 'spot').slice(0, LIGHT_SLOTS.spot),
    ...specs.filter((spec) => spec.kind === 'point').slice(0, LIGHT_SLOTS.point),
  ];
}

export const ROOM_LIGHTS: Record<RoomId, LightSpec[]> = Object.fromEntries(
  ROOM_IDS.map((id) => [id, fitRig(defaultRig(id))]),
) as Record<RoomId, LightSpec[]>;
