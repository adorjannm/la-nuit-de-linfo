import { LIGHT_SLOTS, ROOM_IDS, type LightSpec, type RoomId } from '../contracts';
import { BAYS, HALL_CENTER, HOLOGRAM_CENTER, ROOM_LAYOUTS, isTopicRoom } from '../layout';
import { ROOM_THEMES } from '../theme';

const WARM = '#fff1d6';

/**
 * What the engine's light rig does in each room (room-local coordinates, at most LIGHT_SLOTS).
 * Rooms never mount real lights: their fixtures are emissive meshes placed where these lights are.
 */
function rig(room: RoomId): LightSpec[] {
  const { depth, height } = ROOM_LAYOUTS[room].size;
  const { accent } = ROOM_THEMES[room];

  if (isTopicRoom(room)) {
    return [
      // one warm spot per bay, from the fixture above the plinth, leaning in from the aisle
      ...BAYS.map((bay, index): LightSpec => ({
        kind: 'spot',
        position: [bay.plinth[0] * 0.55, height - 0.4, bay.plinth[1]],
        target: [bay.plinth[0], 1.6, bay.plinth[1]],
        color: WARM,
        intensity: 260,
        angle: 0.55,
        penumbra: 0.8,
        distance: 16,
        castShadow: index < 2,
      })),
      { kind: 'point', position: [0, height - 1.4, -depth * 0.45], color: '#ffe9c8', intensity: 55, distance: 34 },
      { kind: 'point', position: [0, 3, -depth + 2.5], color: accent, intensity: 45, distance: 14 },
    ];
  }

  if (room === 'entrance') {
    const [x, z] = HOLOGRAM_CENTER;
    return [
      { kind: 'spot', position: [x, height - 0.4, z], target: [x, 0, z], color: accent, intensity: 300, angle: 0.5, penumbra: 0.9, distance: 14, castShadow: true },
      { kind: 'spot', position: [-4.8, height - 0.5, -depth + 5], target: [-4.8, 3.2, -depth], color: WARM, intensity: 200, angle: 0.6, penumbra: 0.8, distance: 14 },
      { kind: 'spot', position: [4.8, height - 0.5, -depth + 5], target: [4.8, 3.2, -depth], color: WARM, intensity: 200, angle: 0.6, penumbra: 0.8, distance: 14 },
      { kind: 'spot', position: [0, height - 0.5, -3], target: [0, 0, -4.5], color: WARM, intensity: 120, angle: 0.7, penumbra: 1, distance: 14 },
      { kind: 'point', position: [x, 2.4, z], color: accent, intensity: 70, distance: 16 },
      { kind: 'point', position: [0, height - 1.5, -depth / 2], color: '#ffe9c8', intensity: 40, distance: 30 },
    ];
  }

  if (room === 'hall') {
    const [x, z] = HALL_CENTER;
    return [
      { kind: 'spot', position: [x, height - 0.3, z], target: [x, 0, z], color: '#fff6e0', intensity: 1400, angle: 0.95, penumbra: 0.9, distance: 40, castShadow: true },
      { kind: 'spot', position: [0, height - 0.5, -4], target: [0, 0, -9], color: '#fff6e0', intensity: 500, angle: 0.9, penumbra: 1, distance: 30 },
      { kind: 'spot', position: [0, height - 0.5, -depth + 4], target: [0, 0, -depth + 9], color: '#fff6e0', intensity: 500, angle: 0.9, penumbra: 1, distance: 30 },
      { kind: 'point', position: [x, 5, z], color: '#fff3d6', intensity: 520, distance: 60 },
      { kind: 'point', position: [x, height - 2, z - 8], color: '#ffe7b0', intensity: 260, distance: 50 },
    ];
  }

  // shop
  return [
    { kind: 'spot', position: [-3.4, height - 0.4, -7.5], target: [-6.4, 1.5, -7.5], color: '#ffd9a8', intensity: 220, angle: 0.75, penumbra: 0.9, distance: 12, castShadow: true },
    { kind: 'spot', position: [3.6, height - 0.4, -7.5], target: [6, 1.2, -7.5], color: '#ffd9a8', intensity: 180, angle: 0.6, penumbra: 0.9, distance: 12 },
    { kind: 'spot', position: [0, height - 0.4, -depth + 4], target: [0, 4.4, -depth], color: accent, intensity: 90, angle: 0.8, penumbra: 1, distance: 10 },
    { kind: 'point', position: [0, height - 1.2, -depth / 2], color: '#ffd7a6', intensity: 70, distance: 26 },
    { kind: 'point', position: [0, 2, -depth + 0.6], color: '#fff1d0', intensity: 90, distance: 14 },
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
  ROOM_IDS.map((id) => [id, fitRig(rig(id))]),
) as Record<RoomId, LightSpec[]>;
