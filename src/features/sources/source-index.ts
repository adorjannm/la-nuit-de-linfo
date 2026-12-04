// Pure helpers for the /sources/ page: which exhibits cite which source, grouped by gallery.
// No React; the page and the tests share them.
import { STRATEGY_IDS } from '@/domain/constants';
import type { Exhibit, Gallery, Source } from '@/domain/types';

export interface Citation {
  exhibitId: string;
  title: string;
  yearLabel: string;
  /** Past/present exhibits state sourced facts; future ones are labelled scenarios. */
  kind: 'fact' | 'scenario';
}

export interface SourceEntry {
  source: Source;
  citedBy: Citation[];
}

export interface GallerySources {
  galleryId: Gallery['id'];
  galleryTitle: string;
  entries: SourceEntry[];
}

export interface SourceIndex {
  groups: GallerySources[];
  /** Registered sources that no published exhibit cites yet. */
  uncited: Source[];
  /** Exhibit citations whose source ID is not in the registry (should never ship). */
  missing: { exhibitId: string; sourceId: string }[];
}

/** Room key for sources that no listed gallery cites. */
export const OTHER_ROOM = 'other';

/**
 * Anchor ID of one source row. Rooms are part of the key because two rooms can cite the
 * same report, and each of those rows must keep a unique, linkable anchor.
 */
export function sourceAnchor(room: Gallery['id'] | typeof OTHER_ROOM, sourceId: string): string {
  return `source-${room}-${sourceId}`;
}

/** Every exhibit of a gallery in visit order: past, present, then futures A–C. */
export function galleryExhibits(gallery: Gallery): Exhibit[] {
  return [gallery.past, gallery.present, ...STRATEGY_IDS.map((id) => gallery.future[id].exhibit)];
}

export function buildSourceIndex(
  galleries: readonly Gallery[],
  sources: Readonly<Record<string, Source>>,
): SourceIndex {
  const cited = new Set<string>();
  const missing: SourceIndex['missing'] = [];

  const groups = galleries.map((gallery) => {
    const entries = new Map<string, SourceEntry>();
    for (const exhibit of galleryExhibits(gallery)) {
      for (const sourceId of exhibit.sourceIds) {
        const source = sources[sourceId];
        if (!source) {
          missing.push({ exhibitId: exhibit.id, sourceId });
          continue;
        }
        cited.add(sourceId);
        const entry = entries.get(sourceId) ?? { source, citedBy: [] };
        entry.citedBy.push({
          exhibitId: exhibit.id,
          title: exhibit.title,
          yearLabel: exhibit.yearLabel,
          kind: exhibit.period === 'future' ? 'scenario' : 'fact',
        });
        entries.set(sourceId, entry);
      }
    }
    return { galleryId: gallery.id, galleryTitle: gallery.title, entries: [...entries.values()] };
  });

  const uncited = Object.values(sources)
    .filter((s) => !cited.has(s.id))
    .sort((a, b) => a.title.localeCompare(b.title, 'en'));

  return { groups: groups.filter((g) => g.entries.length > 0), uncited, missing };
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * Formats the partial ISO dates used in the registry ('2026', '2025-07', '2022-04-04')
 * without time zones, so the static export and the browser always agree.
 */
export function formatSourceDate(value: string | undefined): string | null {
  if (!value) return null;
  const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value.trim());
  if (!match) return value;
  const [, year, month, day] = match;
  const monthName = month ? MONTHS[Number(month) - 1] : undefined;
  if (month && !monthName) return value;
  if (!monthName) return year;
  return day ? `${Number(day)} ${monthName} ${year}` : `${monthName} ${year}`;
}
