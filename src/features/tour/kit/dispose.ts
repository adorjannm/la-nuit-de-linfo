import { disposeHoloMaterials } from './hologram';
import { disposeLabelTextures } from './label-texture';
import { disposeKitMaterials } from './materials';

/** Frees every cache of the kit (materials, hologram shaders, label textures): call once when the tour unmounts. */
export function disposeKit(): void {
  disposeKitMaterials();
  disposeHoloMaterials();
  disposeLabelTextures();
}
