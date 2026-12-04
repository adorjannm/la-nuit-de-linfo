import type { RoomSize, Vec3 } from '../types';

/*
 * The Earth Observatory's floor plan, in room space (metres, origin at the floor centre, -z
 * toward the back wall). Pure data and maths, shared by the room file, the art and the tests.
 *
 * A circular rotunda is centred on the Earth, a little behind the room's centre. The four
 * stations stand on a ring around it, two toward the entrance and two toward the back, and
 * GAIA-46's lab sits on the axis against the back wall. Visitors stand on the outer side of
 * each station, so the model is in front of them and the Earth rises behind it.
 */

export const PLANET_SIZE: RoomSize = { width: 22, depth: 22, height: 8.6 };

/** Centre of the rotunda and the Earth, on the floor. */
export const CENTRE: [number, number] = [0, -1];
export const EARTH_RADIUS = 2.25;
export const EARTH_POSITION: Vec3 = [CENTRE[0], 3.7, CENTRE[1]];

/** The colonnade of graphite fins, and the doorway gaps it leaves. */
export const ROTUNDA_RADIUS = 9.6;
export const DOOR_OFFSET = -3.5;

const FIN_STEP_DEGREES = 7.5;
/** Angles (degrees from the back axis, + toward +x) kept open in the colonnade, with half-widths. */
const OPENINGS: readonly { at: number; half: number }[] = [
  // The stations' viewing points, just outside the ring.
  { at: -120, half: 8 },
  { at: -40, half: 6 },
  { at: 40, half: 6 },
  { at: 120, half: 8 },
  // The doorways on the side walls, seen from the centre.
  { at: -78, half: 9 },
  { at: 78, half: 9 },
];
/** Half the opening toward the entrance, around 180 degrees. */
const ENTRANCE_HALF = 34;

/** True where the colonnade leaves a gap at `degrees` around the centre. */
export function isOpening(degrees: number): boolean {
  if (Math.abs(degrees) > 180 - ENTRANCE_HALF) return true;
  return OPENINGS.some(({ at, half }) => Math.abs(degrees - at) < half);
}

/** The angles, in degrees, at which the colonnade's fins stand. */
export function finAngles(): number[] {
  const angles: number[] = [];
  for (let degrees = -180 + FIN_STEP_DEGREES / 2; degrees < 180; degrees += FIN_STEP_DEGREES) {
    if (!isOpening(degrees)) angles.push(degrees);
  }
  return angles;
}

/** Angle of a floor point around the centre, in degrees from the back axis. */
export function angleAt(x: number, z: number): number {
  return (Math.atan2(x - CENTRE[0], -(z - CENTRE[1])) * 180) / Math.PI;
}

export const STATION_RING = 7;
/** Height of the top of a station plinth: models stand on it. */
export const STATION_TOP = 0.8;
/** How far beyond its station the visitor stands. */
const VIEW_DISTANCE = 3.5;

export type StationId = 'P1' | 'P2' | 'P3' | 'P4';
export type FocusId = StationId | 'gaia';

/** Angle of each station around the centre, in radians from the back axis (-z), positive toward +x. */
const STATION_ANGLES: Record<StationId, number> = {
  P1: (-120 * Math.PI) / 180,
  P2: (-40 * Math.PI) / 180,
  P3: (40 * Math.PI) / 180,
  P4: (120 * Math.PI) / 180,
};

export interface Station {
  id: StationId;
  /** Centre of the plinth on the floor. */
  x: number;
  z: number;
  /** Turn about y that points the model's front (+z) away from the Earth, toward the visitor. */
  yaw: number;
  /** Where the visitor stands, as [x, z], and the point they look at. */
  stand: [number, number];
  look: Vec3;
}

function station(id: StationId): Station {
  const angle = STATION_ANGLES[id];
  // Unit vector from the centre outward to the station.
  const ux = Math.sin(angle);
  const uz = -Math.cos(angle);
  const x = CENTRE[0] + ux * STATION_RING;
  const z = CENTRE[1] + uz * STATION_RING;
  return {
    id,
    x,
    z,
    yaw: Math.atan2(ux, uz),
    stand: [x + ux * VIEW_DISTANCE, z + uz * VIEW_DISTANCE],
    look: [x, STATION_TOP + 0.55, z],
  };
}

export const STATIONS: readonly Station[] = (['P1', 'P2', 'P3', 'P4'] as const).map(station);

/** GAIA-46's lab: a console against the back wall and the sensor mast beside it. */
export const GAIA_CONSOLE: [number, number] = [0, -PLANET_SIZE.depth / 2 + 1.3];
export const GAIA_MAST: [number, number] = [1.9, -PLANET_SIZE.depth / 2 + 1.1];

/** How close to a standing point counts as being at that station. */
const STATION_REACH = 1.4;
/** How close to the console counts as being at the lab. */
const GAIA_REACH = 3.2;

/** The station (or the GAIA-46 lab) a visitor at floor point (x, z) is attending, if any. */
export function focusAt(x: number, z: number): FocusId | null {
  let best: { id: StationId; distance: number } | null = null;
  for (const entry of STATIONS) {
    const distance = Math.hypot(x - entry.stand[0], z - entry.stand[1]);
    if (distance <= STATION_REACH && (!best || distance < best.distance)) best = { id: entry.id, distance };
  }
  if (best) return best.id;
  return Math.hypot(x - GAIA_CONSOLE[0], z - GAIA_CONSOLE[1]) <= GAIA_REACH ? 'gaia' : null;
}

/** Order of the Earth's overlay channels in its shader. */
export const FOCUS_ORDER: readonly FocusId[] = ['P1', 'P2', 'P3', 'P4', 'gaia'];

/** The light each focus casts on the Earth's atmosphere; null focus is the neutral emerald-blue. */
export const FOCUS_COLOURS: Record<FocusId | 'none', string> = {
  none: '#5fb8c9',
  P1: '#d08a4c',
  P2: '#c47ab0',
  P3: '#e3c45a',
  P4: '#4fd6c4',
  gaia: '#6fa8ff',
};
