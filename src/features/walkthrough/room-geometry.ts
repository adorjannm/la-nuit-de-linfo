import {
  DEFAULT_DOORS,
  type DoorPlacement,
  type Doorway,
  type RoomDefinition,
  type RoomExhibit,
  type RoomSize,
  type Vec3,
  type Wall,
} from './rooms/types';

/*
 * Pure room geometry, in room space (metres, origin at the floor centre, -z toward the back).
 * The shell builds walls from it and the scene walks between the stops it resolves.
 */

export const WALL_THICKNESS = 0.2;
export const DOOR_WIDTH = 1.6;
/** Visitors keep this far from the walls. */
export const FLOOR_MARGIN = 0.45;
export const EYE_HEIGHT = 1.56;
/** How far a pointer may move, in CSS pixels, before a click counts as a drag. */
export const DRAG_THRESHOLD = 6;
/** Where a doorway stop stands, inside the room, before the page changes. */
const DOOR_APPROACH = 1.15;
/** Where a visitor arriving through a doorway stops, inside the room. */
const DOOR_ARRIVAL = 1.6;
const DEFAULT_VIEWING_DISTANCE = 2.2;

export type Point = [number, number];

/** Where the visitor stands, and what they look at from there. */
export interface Stop {
  x: number;
  z: number;
  look: Vec3;
}

export function doorHeight(size: RoomSize) {
  return Math.min(2.9, size.height - 0.5);
}

export function clampToFloor(size: RoomSize, [x, z]: Point, margin = FLOOR_MARGIN): Point {
  const halfWidth = Math.max(size.width / 2 - margin, 0);
  const halfDepth = Math.max(size.depth / 2 - margin, 0);
  return [Math.min(Math.max(x, -halfWidth), halfWidth), Math.min(Math.max(z, -halfDepth), halfDepth)];
}

export interface DoorFrame {
  wall: Wall;
  /** Centre of the opening, on the floor, in the plane of the wall's inner face. */
  x: number;
  z: number;
  /** Unit vector out of the room, through the doorway. */
  out: Point;
  /** The opening's centre measured along its wall, after clamping it clear of the corners. */
  along: number;
  width: number;
  height: number;
}

const OUTWARD: Record<Wall, Point> = { left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] };

export function doorFrame(size: RoomSize, { wall, offset }: DoorPlacement): DoorFrame {
  const side = wall === 'left' || wall === 'right';
  // By default, side doorways sit a quarter of the way back, where the entrance view can see them.
  const requested = offset ?? (side ? -size.depth / 4 : 0);
  const wallLength = side ? size.depth : size.width;
  const limit = Math.max(wallLength / 2 - DOOR_WIDTH / 2 - 0.3, 0);
  const along = Math.min(Math.max(requested, -limit), limit);
  const out = OUTWARD[wall];
  return {
    wall,
    x: side ? out[0] * size.width / 2 : along,
    z: side ? along : out[1] * size.depth / 2,
    out,
    along,
    width: DOOR_WIDTH,
    height: doorHeight(size),
  };
}

export function roomDoors(room: Pick<RoomDefinition, 'size' | 'doors'>): Record<Doorway, DoorFrame> {
  return {
    previous: doorFrame(room.size, room.doors?.previous ?? DEFAULT_DOORS.previous),
    next: doorFrame(room.size, room.doors?.next ?? DEFAULT_DOORS.next),
  };
}

export function doorStop(frame: DoorFrame): Stop {
  const [ox, oz] = frame.out;
  return {
    x: frame.x - ox * DOOR_APPROACH,
    z: frame.z - oz * DOOR_APPROACH,
    look: [frame.x + ox * 3, 1.5, frame.z + oz * 3],
  };
}

/** Arriving through a doorway: stand 1.6 m inside it, facing into the room. */
export function arrivalStop(frame: DoorFrame): Stop {
  const [ox, oz] = frame.out;
  return {
    x: frame.x - ox * DOOR_ARRIVAL,
    z: frame.z - oz * DOOR_ARRIVAL,
    look: [frame.x - ox * (DOOR_ARRIVAL + 3), EYE_HEIGHT - 0.15, frame.z - oz * (DOOR_ARRIVAL + 3)],
  };
}

/** Length of the passage behind each doorway, and the distance between two joined doorways' inner faces. */
export const PASSAGE_LENGTH = 2.1;
export const DOORWAY_GAP = 2 * WALL_THICKNESS + PASSAGE_LENGTH;

/** A rigid move on the floor: turn about the vertical axis, then shift. */
export interface Placement {
  position: Vec3;
  rotationY: number;
}

const heading = ([x, z]: Point) => Math.atan2(x, z);

/** Rotation about y by `angle`, as three.js applies `rotation.y`. */
function turn([x, z]: Point, angle: number): Point {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [x * cos + z * sin, -x * sin + z * cos];
}

export function applyPlacement({ position, rotationY }: Placement, point: Point): Point {
  const [x, z] = turn(point, rotationY);
  return [x + position[0], z + position[2]];
}

export function rotatePoint({ rotationY }: Placement, direction: Point): Point {
  return turn(direction, rotationY);
}

export function invertPlacement({ position, rotationY }: Placement): Placement {
  const [x, z] = turn([-position[0], -position[2]], -rotationY);
  return { position: [x, 0, z], rotationY: -rotationY };
}

/**
 * Where room B goes, in room A's space, so that B's doorway `b` joins A's doorway `a`: the two
 * doorways face each other one passage apart. Every room lies on its own side of its doorway
 * wall, so two joined rooms never overlap.
 */
export function joinRooms(a: DoorFrame, b: DoorFrame): Placement {
  const rotationY = heading([-a.out[0], -a.out[1]]) - heading(b.out);
  const [bx, bz] = turn([b.x, b.z], rotationY);
  return {
    position: [a.x + a.out[0] * DOORWAY_GAP - bx, 0, a.z + a.out[1] * DOORWAY_GAP - bz],
    rotationY,
  };
}

/**
 * The points a doorway walk passes through, in A's space: lined up in front of A's doorway, through
 * it and the passage, through B's doorway, to B's arrival stop. A curve through them is the walk.
 */
export function doorwayPath(from: Point, a: DoorFrame, join: Placement, b: DoorFrame): Point[] {
  const [ox, oz] = a.out;
  const approach: Point = [a.x - ox * DOOR_APPROACH, a.z - oz * DOOR_APPROACH];
  // Skip the approach point when the visitor already stands on it or between it and the doorway.
  const ahead = (from[0] - approach[0]) * ox + (from[1] - approach[1]) * oz;
  const near = Math.hypot(from[0] - approach[0], from[1] - approach[1]) < 0.3;
  const arrival = arrivalStop(b);
  return [
    from,
    ...(near || ahead > 0 ? [] : [approach]),
    [a.x, a.z],
    [a.x + ox * DOORWAY_GAP / 2, a.z + oz * DOORWAY_GAP / 2],
    applyPlacement(join, [b.x, b.z]),
    applyPlacement(join, [arrival.x, arrival.z]),
  ];
}

export interface Entrance {
  /** Where the visitor starts, as [x, z]. */
  visitor: Point;
  /** The establishing camera, behind and above the visitor, and the point it orbits. */
  camera: Vec3;
  target: Vec3;
}

export function entrance(size: RoomSize): Entrance {
  const front = size.depth / 2;
  const visitorZ = front - Math.min(4.2, size.depth * 0.35);
  return {
    visitor: [0, visitorZ],
    camera: [0, Math.min(3.45, size.height - CEILING_CLEARANCE - 0.1), front - 0.35],
    target: [0, 0.95, visitorZ - Math.min(6, size.depth * 0.45)],
  };
}

/** Headroom the entrance camera keeps below the ceiling. */
export const CEILING_CLEARANCE = 0.5;

export interface OrbitLimits {
  minPolarAngle: number;
  maxPolarAngle: number;
  minAzimuthAngle: number;
  maxAzimuthAngle: number;
}

/**
 * How far the entrance view may orbit while staying inside the room. The camera starts against
 * the front wall, so it may only rise (up to the ceiling's clearance) and swing sideways (short
 * of the side walls). Orbiting up used to lift it through the ceiling, which then hid the room.
 */
export function orbitLimits(size: RoomSize, { camera, target }: Pick<Entrance, 'camera' | 'target'>): OrbitLimits {
  const dx = camera[0] - target[0];
  const dy = camera[1] - target[1];
  const dz = camera[2] - target[2];
  const radius = Math.hypot(dx, dy, dz);
  const polar = Math.acos(dy / radius);
  const ceiling = size.height - CEILING_CLEARANCE;
  const highest = Math.acos(Math.min(1, Math.max(-1, (ceiling - target[1]) / radius)));
  const reach = radius * Math.sin(polar);
  const sideways = Math.asin(Math.min(1, Math.max(0, size.width / 2 - FLOOR_MARGIN) / reach));
  const azimuth = Math.min(0.42, sideways);
  return {
    minPolarAngle: Math.min(polar, highest),
    maxPolarAngle: polar,
    minAzimuthAngle: -azimuth,
    maxAzimuthAngle: azimuth,
  };
}

/** Stand `distance` from the exhibit toward the entrance, unless the room file says where. */
export function exhibitStop(size: RoomSize, exhibit: RoomExhibit): Stop {
  const look = exhibit.look;
  if (exhibit.stand) {
    const [x, z] = clampToFloor(size, exhibit.stand);
    return { x, z, look };
  }
  const [startX, startZ] = entrance(size).visitor;
  const dx = startX - look[0];
  const dz = startZ - look[2];
  const length = Math.hypot(dx, dz);
  const [ux, uz] = length > 1e-6 ? [dx / length, dz / length] : [0, 1];
  const distance = exhibit.distance ?? DEFAULT_VIEWING_DISTANCE;
  const [x, z] = clampToFloor(size, [look[0] + ux * distance, look[2] + uz * distance]);
  return { x, z, look };
}

const INWARD_YAW: Record<Wall, number> = { left: Math.PI / 2, right: -Math.PI / 2, back: 0, front: Math.PI };

/**
 * Hangs something flat on a wall: the position and rotation that put an object's local +z
 * facing into the room, `inset` metres off the wall's face. `along` follows the doorway offsets.
 */
export function wallMount(
  size: RoomSize,
  wall: Wall,
  { along = 0, height = 1.6, inset = 0.02 }: { along?: number; height?: number; inset?: number } = {},
): { position: Vec3; rotation: Vec3 } {
  const [ox, oz] = OUTWARD[wall];
  const side = wall === 'left' || wall === 'right';
  const x = side ? ox * (size.width / 2 - inset) : along;
  const z = side ? along : oz * (size.depth / 2 - inset);
  return { position: [x, height, z], rotation: [0, INWARD_YAW[wall], 0] };
}

/** A floor click: walk to the (clamped) point, facing the way the visitor walked. */
export function floorStop(size: RoomSize, from: Point, to: Point): Stop {
  const [x, z] = clampToFloor(size, to);
  const dx = x - from[0];
  const dz = z - from[1];
  const length = Math.hypot(dx, dz);
  const [ux, uz] = length > 1e-6 ? [dx / length, dz / length] : [0, -1];
  return { x, z, look: [x + ux * 3, EYE_HEIGHT - 0.2, z + uz * 3] };
}
