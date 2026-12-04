/**
 * Wayfinding labels for the atrium map and lists (D2).
 * Names follow PRODUCT_SPEC.md §3. Topics describe each room in plain words; they are
 * navigation copy, not exhibit content. Accents reference the CSS tokens in globals.css.
 * Once every `content/galleries/<id>.ts` exists, `name` should match its `Gallery.title`.
 */
import { GALLERY_IDS } from '@/domain/constants';
import type { GalleryId } from '@/domain/types';

export interface GalleryDirectoryEntry {
  id: GalleryId;
  name: string;
  topic: string;
  /** CSS colour value, e.g. `var(--gallery-planet)`. Reads on paper. */
  accent: string;
  /** The room's deep wall colour, e.g. `var(--wall-planet)`. Reads under ivory text. */
  wall: string;
}

const LABELS: Record<GalleryId, { name: string; topic: string }> = {
  planet: { name: 'The Planet', topic: 'Energy and climate' },
  'human-body': { name: 'The Human Body', topic: 'Medicine and genetics' },
  'human-mind': { name: 'The Human Mind', topic: 'Artificial intelligence' },
  'beyond-earth': { name: 'Beyond Earth', topic: 'Space exploration' },
  'living-together': { name: 'Living Together', topic: 'Connection and inclusion' },
  essentials: { name: 'The Essentials', topic: 'Food and farming' },
};

export const GALLERY_DIRECTORY: readonly GalleryDirectoryEntry[] = GALLERY_IDS.map((id) => ({
  id,
  ...LABELS[id],
  accent: `var(--gallery-${id})`,
  wall: `var(--wall-${id})`,
}));

export function getGalleryName(id: GalleryId): string {
  return LABELS[id].name;
}
