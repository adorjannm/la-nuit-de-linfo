import type { ExhibitId } from '@/content/exhibits/culture';

export type CultureExhibitId = Extract<ExhibitId, 'C1' | 'C2' | 'C3' | 'C4'>;
import type { CultureSupportingId } from '@/content/exhibits/culture-supporting';
import type { RoomSize, Vec3 } from '../types';

/*
 * Floor plan of the Culture room, "The Living Archive". Pure data and maths, no three.js, so the
 * layout can be tested. Room space: metres, origin at the centre of the floor, -z toward the
 * back wall; visitors enter at the front (+z).
 *
 *            back wall: doorway to Exploration, Voices of Identity bench beside it
 *     C2 Mass Cultural Tourism            C3 AI-Generated Art
 *                      ( Memory Core, suspended )
 *     C1 Digital Streaming   Voice of     C4 Digital Cultural Archives
 *                            Humanity
 *            front quarter: entrance, kept clear; doorway from Technology on the right
 */

export const CULTURE_SIZE: RoomSize = { width: 18, depth: 22, height: 8 };

/** Centre of the suspended Memory Core. */
export const CORE_CENTER: Vec3 = [0, 4.5, -2.4];
export const CORE_RADIUS = 0.8;

export interface CultureZone {
  id: CultureExhibitId;
  /** Where the centrepiece stands on the floor, [x, z]. */
  floor: [number, number];
  /** The wall its exhibition panel hangs on. */
  wall: 'left' | 'right';
  /** Where the visitor looks on arrival. */
  look: Vec3;
  /** Where the visitor stands, [x, z]. */
  stand: [number, number];
  /** The zone's light: the Memory Core turns toward it. */
  hue: string;
}

export const CULTURE_ZONES: readonly CultureZone[] = [
  { id: 'C1', floor: [-5.4, 2.4], wall: 'left', look: [-5.6, 1.35, 2.4], stand: [-2.7, 3.6], hue: '#f0b25e' },
  { id: 'C2', floor: [-5.3, -6.4], wall: 'left', look: [-5.4, 1.05, -6.4], stand: [-2.4, -4.6], hue: '#d98a52' },
  { id: 'C3', floor: [5.3, -6.4], wall: 'right', look: [5.4, 1.4, -6.4], stand: [2.4, -4.6], hue: '#c45a6e' },
  { id: 'C4', floor: [5.4, 2.4], wall: 'right', look: [5.6, 1.3, 2.4], stand: [2.7, 3.6], hue: '#e6cf9c' },
];

export interface SupportingPlacement {
  id: CultureSupportingId;
  floor: [number, number];
  look: Vec3;
  stand?: [number, number];
  distance?: number;
}

export const CULTURE_SUPPORTING_PLACES: readonly SupportingPlacement[] = [
  { id: 'memory-core', floor: [CORE_CENTER[0], CORE_CENTER[2]], look: CORE_CENTER, stand: [0, 3.2] },
  { id: 'voice-of-humanity', floor: [2.3, 0.6], look: [2.3, 1.3, 0.6], stand: [1.2, 2.4] },
  { id: 'voices-of-identity', floor: [-2.9, -9.9], look: [-2.9, 0.7, -9.9], stand: [-2.2, -7.9] },
];

/** Doorways: back from Technology on the right wall, near the front; on to Exploration through the back arch. */
export const CULTURE_DOORS = {
  previous: { wall: 'right', offset: 6 },
  next: { wall: 'back', offset: 0 },
} as const;

/** Arcade bays along each side wall (z of each arch's centre). Zone panels hang in the outer bays. */
export const ARCADE_BAYS = [2.4, -2.0, -6.4] as const;
export const ARCH_SPAN = 3.6;
export const ARCH_SPRING = 4.4;

const FOCUS_CONE = Math.cos((24 * Math.PI) / 180);
const FOCUS_RANGE = 9;

/**
 * The exhibit zone the visitor is facing, or null. `eye` is the camera position and `forward`
 * its unit view direction. A zone counts when its look point lies within a narrow cone ahead and
 * within reach; the most central one wins.
 */
export function facedZone(eye: Vec3, forward: Vec3, zones: readonly CultureZone[] = CULTURE_ZONES): CultureExhibitId | null {
  let best: CultureExhibitId | null = null;
  let bestAlignment = FOCUS_CONE;
  for (const zone of zones) {
    const dx = zone.look[0] - eye[0];
    const dy = zone.look[1] - eye[1];
    const dz = zone.look[2] - eye[2];
    const distance = Math.hypot(dx, dy, dz);
    if (distance < 0.01 || distance > FOCUS_RANGE) continue;
    const alignment = (dx * forward[0] + dy * forward[1] + dz * forward[2]) / distance;
    if (alignment > bestAlignment) {
      bestAlignment = alignment;
      best = zone.id;
    }
  }
  return best;
}
