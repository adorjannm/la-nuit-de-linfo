import type { ComponentType } from 'react';

/*
 * Room space, shared by everything a room file places: metres, origin at the centre of the
 * floor, +x to the right, +y up, -z toward the back wall. Visitors enter at the front (+z).
 */

export type Vec3 = [number, number, number];

export interface RoomSize {
  /** Left wall to right wall (x). */
  width: number;
  /** Front wall to back wall (z). */
  depth: number;
  /** Floor to ceiling (y). */
  height: number;
}

export type Wall = 'left' | 'right' | 'back' | 'front';
export type Doorway = 'previous' | 'next';

export interface DoorPlacement {
  wall: Wall;
  /**
   * Metres from the middle of that wall, measured along it: along z on the left and right walls
   * (negative toward the back), along x on the back and front walls (negative toward the left wall).
   * Default: a quarter of the room's depth toward the back on the side walls, centred on end walls.
   */
  offset?: number;
}

export interface RoomExhibit {
  /** Matches the `id` of an `<Exhibit>` wrapper in the room's contents. */
  id: string;
  title: string;
  description: string;
  /** The point the visitor looks at on arrival, usually the middle of the object. */
  look: Vec3;
  /** Where the visitor stands, as [x, z]. Defaults to `distance` metres from `look`, toward the entrance. */
  stand?: [number, number];
  /** How far from `look` to stand when `stand` is not given. Default 2.2 m; raise it for large pieces. */
  distance?: number;
  /**
   * Opened in a modal dialog when the visitor arrives at the exhibit; the exhibit prompt then
   * offers a button to open it again. For exhibits the visitor uses, not only reads.
   */
  dialog?: ExhibitDialog;
}

export interface ExhibitDialog {
  title: string;
  /** Label of the button that reopens the dialog. */
  openLabel: string;
  Content: ComponentType;
}

/** What an artist composes. The room's name, colour and place in the chain live in ./chain.ts. */
export interface RoomDefinition {
  size: RoomSize;
  /** Doorways default to the next room on the right wall and the previous room on the left wall. */
  doors?: Partial<Record<Doorway, DoorPlacement>>;
  /** Exhibits with text. Each is listed for keyboard and screen-reader visitors, even without WebGL. */
  exhibits?: RoomExhibit[];
  /**
   * The `id` of an exhibit the visitor walks to by themselves on entering the room (from the
   * entrance view or through a doorway), without a click. For a room built around one exhibit.
   */
  autoVisit?: string;
  /** Anything in the room: any React Three Fiber JSX, anywhere, at any scale. */
  Contents?: ComponentType;
}

export const DEFAULT_DOORS: Record<Doorway, DoorPlacement> = {
  next: { wall: 'right' },
  previous: { wall: 'left' },
};
