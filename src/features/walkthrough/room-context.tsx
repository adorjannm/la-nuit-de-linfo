import { createContext, useContext } from 'react';
import { Color, MeshStandardMaterial } from 'three';
import type { RoomSize } from './rooms/types';
import { roomSurfaces } from './room-textures';

export type SceneQuality = 'full' | 'lite';

/** Textured materials for one room, shared by the shell and available to room contents. */
export function roomMaterials(lite: boolean, accent: string) {
  const maps = roomSurfaces(lite);
  const wallColour = new Color(accent).lerp(new Color('#1c2a22'), 0.35);
  return {
    floor: new MeshStandardMaterial({
      color: '#857760',
      map: maps.floor.map,
      roughness: 1,
      roughnessMap: maps.floor.detail,
      bumpMap: maps.floor.detail,
      bumpScale: -1.2,
      metalness: 0.02,
    }),
    wall: new MeshStandardMaterial({
      color: wallColour,
      map: maps.plaster.map,
      roughness: 0.92,
      bumpMap: maps.plaster.detail,
      bumpScale: 0.8,
    }),
    stone: new MeshStandardMaterial({
      color: '#c6b593',
      map: maps.travertine.map,
      roughness: 0.66,
      bumpMap: maps.travertine.detail,
      bumpScale: 0.5,
    }),
    plinth: new MeshStandardMaterial({
      color: '#ddcfb2',
      map: maps.travertine.map,
      roughness: 0.48,
      bumpMap: maps.travertine.detail,
      bumpScale: 0.35,
    }),
    brass: new MeshStandardMaterial({
      color: '#c09a5c',
      map: maps.brushed.map,
      metalness: 0.88,
      roughness: 1,
      roughnessMap: maps.brushed.detail,
    }),
  };
}

export type RoomSurfaces = ReturnType<typeof roomMaterials>;

export interface RoomScene {
  size: RoomSize;
  /** `lite` on software renderers: skip shadows, extra lights and fine detail there. */
  quality: SceneQuality;
  reducedMotion: boolean;
  /**
   * Whether the room is on screen. Neighbouring rooms wait hidden beside the current one so a
   * doorway walk can show them at once; until then they should not animate.
   */
  shown: { readonly current: boolean };
  surfaces: RoomSurfaces;
  /** IDs of the exhibits the room file declares. */
  exhibitIds: ReadonlySet<string>;
  selectExhibit: (id: string) => void;
}

export const RoomSceneContext = createContext<RoomScene | null>(null);

/** The room a piece of contents is rendered in: its size, quality tier, motion preference and materials. */
export function useRoom(): RoomScene {
  const room = useContext(RoomSceneContext);
  if (!room) throw new Error('useRoom must be used inside a walkthrough room.');
  return room;
}
