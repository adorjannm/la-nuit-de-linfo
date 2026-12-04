/**
 * Bug dans la matrice (D6): the unstable archive's four faults.
 *
 * Story: a time traveler brought back an archive from 2046, and it did not travel well. Four
 * small faults hide in details the museum already shows. They all point the same way: the archive
 * was handled in 2047 by someone who had already been inside the Hall of Tomorrow. The field notes
 * reveal who that was: the visitor, writing a year after this visit.
 *
 * Rules:
 * - Faults live only in the museum's fictional interface layer. They never touch sourced facts,
 *   "not a prediction" labels, working counters, budget or decision rules, and gate nothing.
 * - IDs name the place, not the answer, so reading localStorage spoils nothing.
 * - Solutions live here, in the tests and in the README section "Bug dans la matrice" only.
 *
 * Pure module (no React or store), so AURA's dialogue can read it too.
 */
import { ROUTES } from '@/domain/constants';
import { roomRoute } from '@/features/walkthrough/rooms/chain';

// TODO(integration): the planet plaque and both atrium faults lived in the removed 2D gallery and
// atrium pages. Until they are placed in the rooms, their cards point at the Planet room and the
// entrance, where they cannot be found yet.

/** Stable kebab-case IDs saved in `foundAnomalies`. Never rename one: saved finds refer to them. */
export const ANOMALY_IDS = [
  'planet-archive-number',
  'atrium-clock',
  'council-ledger',
  'atrium-floor-plan',
] as const;
export type AnomalyId = (typeof ANOMALY_IDS)[number];

export interface ArchiveAnomaly {
  id: AnomalyId;
  /** Field-notes card heading. Names the place, never the fault. */
  title: string;
  /** Where to look, used in the card's "Visit …" link. */
  place: string;
  href: string;
  /** Cryptic clue: names a place but never the answer. */
  clue: string;
  /** Hint behind a native disclosure: exactly where to look. */
  hint: string;
  /** Label of the card's answer box. */
  question: string;
  /** Accepted answers, English and French, matched as whole words (see `answers.ts`). */
  answers: readonly string[];
  /** What the card shows once the fault is found. */
  restored: string;
  /** AURA's reaction to the find. Unique per fault, so AURA's de-duplication never drops one. */
  aura: { title: string; text: string };
}

type AnomalyRecord = Omit<ArchiveAnomaly, 'id'>;

// A `Record` keyed by ID, so the compiler insists on exactly one record per fault.
const RECORDS: Record<AnomalyId, AnomalyRecord> = {
  'planet-archive-number': {
    title: 'A plaque in The Planet',
    place: 'The Planet',
    href: roomRoute('planet'),
    clue: 'Every object entered the archive in the same year. One plaque disagrees.',
    hint: 'Open the three stations in The Planet and compare the small “Archive no.” line on each plaque.',
    question: 'What year does the odd archive number give?',
    answers: [
      '1846',
      'eighteen forty-six',
      'eighteen hundred forty-six',
      'eighteen hundred and forty-six',
      'mille huit cent quarante-six',
      'dix-huit cent quarante-six',
    ],
    restored: 'Archive no. 1846.PL.02: the 2026 exhibit was catalogued in 1846, two centuries before it existed.',
    aura: {
      title: 'A number out of time',
      text: 'This plaque was catalogued in 1846, two centuries before its object existed. It’s in your field notes now.',
    },
  },
  'atrium-clock': {
    title: 'An instrument in the atrium',
    place: 'the atrium',
    href: ROUTES.entrance,
    clue: 'In the atrium, one instrument disagrees with your watch, and the gap keeps growing.',
    hint: 'Watch the archive clock under “Your visit” for a few seconds.',
    question: 'What is wrong with it?',
    // Phrases rather than bare words like "back", which would accept far too much.
    answers: [
      'backwards',
      'backward',
      'reverse',
      'reversed',
      'counting down',
      'counts down',
      'count down',
      'countdown',
      'rewind',
      'rewinding',
      'goes back',
      'going back',
      'runs back',
      'running back',
      'downwards',
      'downward',
      'à l’envers',
      'à rebours',
      'à reculons',
      'recule',
      'en arrière',
      'inverse',
      'inversée',
      'décompte',
    ],
    restored: 'The archive clock ran backwards from your own time. Now it rests at 20:46:00, the archive’s year read as a time.',
    aura: {
      title: 'Time, reversed',
      text: 'The archive clock was running backwards. It stopped at 20:46, the archive’s own year.',
    },
  },
  'council-ledger': {
    title: 'The Decision Chamber’s ledger',
    place: 'the Decision Chamber',
    href: ROUTES.council,
    clue: 'Someone certified the Decision Chamber’s ledger on a date the archive has not reached.',
    hint: 'Look under the introduction of the Decision Chamber.',
    question: 'In which year was the ledger certified?',
    answers: [
      '2047',
      'twenty forty-seven',
      'two thousand forty-seven',
      'two thousand and forty-seven',
      'deux mille quarante-sept',
    ],
    restored: 'The ledger was certified on 3 December 2047, a year after the archive itself.',
    aura: {
      title: 'A signature from next year',
      text: 'The ledger was certified in 2047, a year after the archive itself.',
    },
  },
  'atrium-floor-plan': {
    title: 'The atrium floor plan',
    place: 'the atrium',
    href: ROUTES.entrance,
    clue: 'The floor plan tells you where you are. Read it again: it also remembers you somewhere else.',
    hint: 'Read every label on the atrium floor plan, including the locked Hall of Tomorrow.',
    question: 'What does the floor plan say, and where?',
    // What the plan says, in any person: naming the room alone is not enough. Accents are
    // ignored, so "là" also reads as the article "la": its forms keep their subject, or
    // "C'était la salle" would pass.
    answers: [
      'were here',
      'was here',
      'been here',
      'étais ici',
      'était ici',
      'étions ici',
      'étiez ici',
      'étaient ici',
      'j’étais là',
      'tu étais là',
      'il était là',
      'elle était là',
      'on était là',
      'nous étions là',
      'vous étiez là',
      'ils étaient là',
      'elles étaient là',
    ],
    restored: 'Inside the locked Hall of Tomorrow, the plan said “You were here”, in a room you had not opened yet.',
    aura: {
      title: 'Someone was here before you',
      text: 'The map remembers you inside the Hall of Tomorrow, a room you have not opened yet.',
    },
  },
};

/** The four faults in visit order: Planet, atrium, Decision Chamber, then the plan's locked Hall. */
export const ARCHIVE_ANOMALIES: readonly ArchiveAnomaly[] = ANOMALY_IDS.map((id) => ({ id, ...RECORDS[id] }));

/** Narrows untrusted input (an event payload, a stored ID) to a known fault. */
export function isAnomalyId(value: unknown): value is AnomalyId {
  return typeof value === 'string' && (ANOMALY_IDS as readonly string[]).includes(value);
}

/** The fault with this ID, or `undefined` for anything else. */
export function getAnomaly(id: string): ArchiveAnomaly | undefined {
  return ARCHIVE_ANOMALIES.find((anomaly) => anomaly.id === id);
}

/** Distinct known faults among stored finds; unknown or stale IDs never count. */
export function countFoundAnomalies(found: readonly string[]): number {
  return ANOMALY_IDS.filter((id) => found.includes(id)).length;
}

/** Closing note of the field notes, shown once all four faults are found. */
export const FINAL_NOTE =
  'You found every fault. The archive number slipped two centuries, the clock ran backwards, ' +
  'the ledger was signed in 2047, and the map remembered you in a room you had not opened yet. ' +
  'Look at the handwriting: these field notes are yours. You wrote them in 2047, after this ' +
  'visit, and left them here for yourself.';
