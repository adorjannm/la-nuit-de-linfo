/**
 * Glitch in the Matrix: the five anomalies hidden in the museum, as pure data and logic.
 * The visitor came back from 2046 with fading memories; reality shows seams where it was edited.
 */
import { ROOM_IDS, type RoomId, type TourLocation } from '../contracts';

export interface GlitchDef {
  id: string;
  room: RoomId;
  /** Short name once found. */
  title: string;
  /** Lead before the visitor has been in the room. */
  vague: string;
  /** Lead once the visitor has been in the room. */
  specific: string;
  /** What the visitor noticed (shown once found). */
  noticed: string;
  /** In-fiction line: why reality shows this seam. */
  why: string;
  /** Three statements for the accessible report; exactly one is true. */
  statements: readonly [string, string, string];
  /** Index of the true statement. */
  answer: 0 | 1 | 2;
}

export const GLITCHES: readonly GlitchDef[] = [
  {
    id: 'lobby-date',
    room: 'entrance',
    title: 'The lobby is dated 2046',
    vague: 'Something in the lobby is sure of the wrong year.',
    specific: 'Look at the left wall of the lobby, near the door you came in by.',
    noticed: 'The date plate on the lobby wall reads 4 December 2046: today, twenty years from now.',
    why: 'You walked back in, but the building still keeps the time you came from.',
    statements: [
      'The date plate in the lobby reads 4 December 2046.',
      'The date plate in the lobby reads 4 December 2006.',
      'The lobby has no date plate at all.',
    ],
    answer: 0,
  },
  {
    id: 'eight-galleries',
    room: 'entrance',
    title: 'Eight galleries, seven rooms',
    vague: 'The museum miscounts itself.',
    specific: 'Read the brass sign beside the gallery door at the far end of the lobby.',
    noticed: 'The sign by the gallery door announces galleries 1 to 8. There are only seven themed rooms.',
    why: 'An eighth room existed in the 2046 you saw. Someone erased it before you did.',
    statements: [
      'The sign by the gallery door lists galleries 1 to 6.',
      'The sign by the gallery door lists galleries 1 to 8, but there are seven.',
      'The sign by the gallery door is blank.',
    ],
    answer: 1,
  },
  {
    id: 'plaque-2031',
    room: 'planet',
    title: 'An exhibit from 2031',
    vague: 'One gallery has room for an exhibit that has not happened yet.',
    specific: 'In the Planet room, look at the floor between the two left-hand bays.',
    noticed: 'A faint outline of a fifth plinth on the Planet floor, with a brass plaque dated 2031.',
    why: 'The museum remembers an achievement from the future you came from. It is waiting for someone to make it.',
    statements: [
      'Between the left bays of the Planet room, a floor plaque is dated 2031.',
      'Between the left bays of the Planet room, a floor plaque is dated 1999.',
      'The Planet room has five plinths, all dated 2016.',
    ],
    answer: 0,
  },
  {
    id: 'cold-shadow',
    room: 'culture',
    title: 'A shadow with nothing to cast it',
    vague: 'Somewhere, the light falls on something that is not there.',
    specific: 'In the Culture room, look at the floor on the right of the centre aisle, between the bays.',
    noticed: 'A round shadow lies on the Culture floor. Nothing stands above it.',
    why: 'Erased things leave their shadows behind for a while. History takes time to forget.',
    statements: [
      'A statue in the Culture room casts two shadows.',
      'The Culture room floor has no shadows at all.',
      'A shadow lies on the Culture room floor with nothing above it.',
    ],
    answer: 2,
  },
  {
    id: 'signed-before',
    room: 'shop',
    title: 'Someone signed before you',
    vague: 'Someone was here before you, and they write like you.',
    specific: 'In the gift shop, read the note pinned on the wall beside the guestbook.',
    noticed: 'A note beside the guestbook, in your own words, dated tomorrow.',
    why: 'You have done this visit before. Each time, you leave yourself a note.',
    statements: [
      'The note beside the guestbook is dated 2006.',
      'The note beside the guestbook is dated tomorrow, in the visitor’s own words.',
      'The note beside the guestbook is signed by the museum director.',
    ],
    answer: 1,
  },
];

export const GLITCH_COUNT = GLITCHES.length;

export const ENDING =
  'Five seams, one story: the date you came from, the room someone erased, the exhibit still to come, the shadow of what is gone, and the note you keep leaving yourself. You did not only bring memories back. You brought the future with you, and it is still leaking through.';

export function getGlitch(id: string): GlitchDef | undefined {
  return GLITCHES.find((glitch) => glitch.id === id);
}

/** The visitor has been in the glitch's room: rooms are visited in order, so reaching it is enough. */
export function isLeadUnlocked(glitch: GlitchDef, location: TourLocation, visitedRooms: readonly RoomId[] = []): boolean {
  if (visitedRooms.includes(glitch.room)) return true;
  return ROOM_IDS.indexOf(location.room) >= ROOM_IDS.indexOf(glitch.room);
}

export function leadText(glitch: GlitchDef, unlocked: boolean): string {
  return unlocked ? glitch.specific : glitch.vague;
}

/** True when `choice` is the index of the glitch's true statement. */
export function checkReport(id: string, choice: number): boolean {
  const glitch = getGlitch(id);
  return glitch !== undefined && glitch.answer === choice;
}

export function foundCount(found: readonly string[]): number {
  return GLITCHES.filter((glitch) => found.includes(glitch.id)).length;
}

/** The ignored-drag threshold of R3F click events, in pixels. */
export const DRAG_THRESHOLD = 6;
