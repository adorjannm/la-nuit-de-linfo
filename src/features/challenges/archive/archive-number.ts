/**
 * Archive numbers printed in the fine print of every exhibit plaque: `<year>.<gallery>.<station>`,
 * e.g. `2046.PL.01` for the Planet's past station. The year is when the object entered the 2046
 * archive, so every number shares it — except one. Bug dans la matrice fault #1: the Planet's
 * present (2026) plaque reads `1846.PL.02`, catalogued two centuries before its object existed.
 * Pure; no React.
 */
import { STATIONS } from '@/domain/constants';
import type { LegacyGalleryId, Station } from '@/domain/types';

/** Year every object entered the archive. */
export const ARCHIVE_ENTRY_YEAR = 2046;
/** The misfiled year on the one anomalous plaque. */
export const MISFILED_YEAR = 1846;

/** Two-letter gallery codes. A `Record` so the compiler checks that all six galleries have one. */
const GALLERY_CODES: Record<LegacyGalleryId, string> = {
  planet: 'PL',
  society: 'SO',
  health: 'HE',
  technology: 'TE',
  culture: 'CU',
  exploration: 'EX',
  // Legacy 2D gallery, still printed on its archived plaques.
  essentials: 'ES',
};

/** True only for the one plaque whose archive number is the fault (Planet, present station). */
export function isAnomalousArchiveNumber(galleryId: LegacyGalleryId, period: Station): boolean {
  return galleryId === 'planet' && period === 'present';
}

/** Archive number for a gallery station, e.g. `archiveNumber('planet', 'past')` → `2046.PL.01`. */
export function archiveNumber(galleryId: LegacyGalleryId, period: Station): string {
  const year = isAnomalousArchiveNumber(galleryId, period) ? MISFILED_YEAR : ARCHIVE_ENTRY_YEAR;
  const station = String(STATIONS.indexOf(period) + 1).padStart(2, '0');
  return `${year}.${GALLERY_CODES[galleryId]}.${station}`;
}
