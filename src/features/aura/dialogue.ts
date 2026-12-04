import { canEnterFuture, getCompletedCount, isGalleryComplete } from '@/domain/completion';
import { BUDGET_STEP, BUDGET_TOTAL, GALLERY_IDS, ROUTES } from '@/domain/constants';
import { getRemaining } from '@/domain/decisions';
import type { AssistanceMode, CuratorEvent, GalleryId, Station, VisitorState } from '@/domain/types';
import { ANOMALY_IDS, countFoundAnomalies, getAnomaly } from '@/features/challenges/archive/anomalies';
import {
  FIRST_ROOM_HREF,
  ROOM_IDS,
  ROOM_INFO,
  isRoomId,
  neighbourRoom,
  roomRoute,
} from '@/features/walkthrough/rooms/chain';

export interface CuratorMessage {
  title: string;
  text: string;
  action?: { label: string; href: string };
}

const galleryNames: Record<GalleryId, string> = {
  planet: 'The Planet',
  'human-body': 'The Human Body',
  'human-mind': 'The Human Mind',
  'beyond-earth': 'Beyond Earth',
  'living-together': 'Living Together',
  essentials: 'The Essentials',
};

const stationGuidance: Record<Station, CuratorMessage> = {
  past: {
    title: 'Find the turning point',
    text: 'Look for the change that made this achievement possible. You can compare it with the 2026 exhibit at the next station.',
  },
  present: {
    title: 'Take stock of 2026',
    text: 'Notice what is already in use and what still needs work. That gap will help you weigh the gallery’s future strategies.',
  },
  future: {
    title: 'Explore a possible 2046',
    text: 'This exhibit is a fictional scenario. Compare the strategies in the decision chamber to see which trade-offs appeal to you.',
  },
};

const museumAction = { label: 'Go to the first room', href: FIRST_ROOM_HREF };
const councilAction = { label: 'Review credits', href: ROUTES.council };
const futureAction = { label: 'Enter the Hall of Tomorrow', href: ROUTES.future };
const fieldNotesAction = { label: 'Open your field notes', href: ROUTES.archive };

export function getCuratorMessage(event: CuratorEvent): CuratorMessage {
  switch (event.type) {
    case 'welcome':
      return {
        title: 'Welcome, time traveler',
        text: 'I’m AURA, your curator from 2046. Step through the doorway and walk from room to room to help reconstruct our archive.',
        action: museumAction,
      };
    case 'gallery-enter':
      return {
        title: `Welcome to ${galleryNames[event.galleryId]}`,
        text: 'Open the past, present and future exhibits, then submit a strategy in the decision chamber. That completes this gallery.',
      };
    case 'exhibit-open':
      return stationGuidance[event.station];
    case 'insufficient-credits':
      return {
        title: `Free up credits for ${galleryNames[event.galleryId]}`,
        text: `The ${BUDGET_TOTAL} credits are shared. Lower another allocation in the Council, then try again in steps of ${BUDGET_STEP}.`,
        action: councilAction,
      };
    case 'gallery-complete':
      return {
        title: `${galleryNames[event.galleryId]} complete`,
        text: 'This gallery is recorded in your archive. Walk on through the next doorway, or return here later to revise your strategy.',
        action: museumAction,
      };
    case 'all-complete':
      return {
        title: 'The Hall of Tomorrow is open',
        text: 'Your six galleries are complete. Visit the Hall to see how your choices shaped the collection.',
        action: futureAction,
      };
    case 'future-enter':
      return {
        title: 'Look back from 2046',
        text: 'Compare the six artifacts your choices shaped. When you’re ready, take a letter from this possible future with you.',
        action: { label: 'Read your letter', href: ROUTES.letter },
      };
    case 'anomaly-found': {
      // Bug dans la matrice: each fault has its own line, so de-duplication never drops a find.
      const anomaly = getAnomaly(event.anomalyId);
      return anomaly
        ? { ...anomaly.aura, action: fieldNotesAction }
        : {
            title: 'An archive anomaly',
            text: 'Something here does not match the rest of the archive. Your field notes can help.',
            action: fieldNotesAction,
          };
    }
    case 'inactivity':
      return {
        title: 'Find your next step',
        text: event.galleryId
          ? `In ${galleryNames[event.galleryId]}, use the station controls to open an exhibit or visit the decision chamber.`
          : 'Walk to a doorway to continue to the next room.',
        action: event.galleryId ? undefined : museumAction,
      };
  }
}

export function getRouteEvent(path: string): CuratorEvent | undefined {
  if (path === ROUTES.entrance) return { type: 'welcome' };
  if (path === ROUTES.future) return { type: 'future-enter' };
}

export function getManualHelp(path: string, state: VisitorState): CuratorMessage {
  if (path === ROUTES.council) {
    return {
      title: 'Plan your museum budget',
      text: `${getRemaining(state)} of your ${BUDGET_TOTAL} credits are available. Adjust allocations in steps of ${BUDGET_STEP}. You can finish a gallery without spending credits.`,
    };
  }
  if (path === ROUTES.future || path === ROUTES.letter) {
    if (!canEnterFuture(state)) {
      return {
        title: 'Finish your collection',
        text: `You’ve completed ${getCompletedCount(state)} of ${GALLERY_IDS.length} galleries. Open all three exhibits and submit a strategy in each to unlock the Hall and letter.`,
        action: museumAction,
      };
    }
    if (path === ROUTES.future) return getCuratorMessage({ type: 'future-enter' });
    return {
      title: 'Keep your letter',
      text: 'Use the letter’s print option to keep a copy of the future you explored.',
    };
  }
  const roomHelp = getRoomHelp(path, state);
  if (roomHelp) return roomHelp;
  const pageHelp = getPageHelp(path, state);
  if (pageHelp) return pageHelp;
  const routeEvent = getRouteEvent(path);
  if (routeEvent) return getCuratorMessage(routeEvent);
  return {
    title: 'Explore the museum',
    text: 'Step through the entrance and walk from room to room to pick up your visit.',
    action: museumAction,
  };
}

// The room's own hint already explains dragging and floor clicks; AURA adds the keyboard way.
const movementHelp = 'No mouse? Use the exhibit buttons and the room links.';

/** Help in a walkable room: where the visitor is in the chain and what lies beyond the next doorway. */
function getRoomHelp(path: string, state: VisitorState): CuratorMessage | undefined {
  const id = path.split('/')[2];
  if (!id || !isRoomId(id) || path !== roomRoute(id)) return;
  const position = `Room ${ROOM_IDS.indexOf(id) + 1} of ${ROOM_IDS.length}.`;
  const title = `You’re in the ${ROOM_INFO[id].title} room`;
  const next = neighbourRoom(id, 'next');
  if (next) {
    const name = ROOM_INFO[next].title;
    return {
      title,
      text: `${position} The next doorway leads to the ${name} room. ${movementHelp}`,
      action: { label: `Continue to ${name}`, href: roomRoute(next) },
    };
  }
  if (canEnterFuture(state)) {
    return {
      title,
      text: `${position} The next doorway leads to the Hall of Tomorrow, and it is open. ${movementHelp}`,
      action: futureAction,
    };
  }
  return {
    title,
    text: `${position} The next doorway leads to the Hall of Tomorrow, which opens once all ${GALLERY_IDS.length} galleries are complete. You’ve completed ${getCompletedCount(state)}. ${movementHelp}`,
  };
}

/** Help on the pages outside the rooms that have a purpose of their own. */
function getPageHelp(path: string, state: VisitorState): CuratorMessage | undefined {
  switch (path) {
    case ROUTES.sources:
      return {
        title: 'Check where the facts come from',
        text: 'Every fact in the museum is listed here by room. Each source links to its original page and shows which exhibits cite it.',
      };
    case ROUTES.challenges:
      return {
        title: 'For the La Nuit de l’Info jury',
        text: 'These are the five partner challenges we entered. Each card names our feature and the official brief, and a ready card links our notes and where to try it.',
      };
    case ROUTES.archive:
      return {
        title: 'Your field notes',
        text: `You’ve logged ${countFoundAnomalies(state.foundAnomalies)} of ${ANOMALY_IDS.length} archive anomalies. When a detail in the museum no longer adds up, select it where you see it, or write here what you noticed.`,
      };
    case ROUTES.gaia46:
      return {
        title: 'Watch a street measure itself',
        text: 'GAIA-46 is a fictional sensor, and every reading is simulated. Let the readings fill in, then press « Simuler un dépassement » to see how it reacts when the street gets too hot. The full history below the latest readings lists every reading the charts show.',
      };
    case ROUTES.dataDetective:
      return {
        title: 'Check a figure before it is shown',
        text: 'Inspect how the renewable share was calculated, find the error and preview the correction. Then accept or reject it with your reason. Your decision stays on this device.',
      };
  }
}

export function getCompletionEvent(
  previous: VisitorState,
  current: VisitorState,
): CuratorEvent | undefined {
  if (previous.galleries === current.galleries) return;
  if (canEnterFuture(current) && !canEnterFuture(previous)) return { type: 'all-complete' };

  const galleryId = GALLERY_IDS.find(
    (id) => isGalleryComplete(current.galleries[id]) && !isGalleryComplete(previous.galleries[id]),
  );
  if (galleryId) return { type: 'gallery-complete', galleryId };
}

export const PROMPT_INTERVAL_MS = 8_000;

const discreetEvents = new Set<CuratorEvent['type']>([
  'welcome',
  'insufficient-credits',
  'gallery-complete',
  'all-complete',
  'future-enter',
  // A find answers the visitor's own action, so it counts as a milestone.
  'anomaly-found',
]);

export interface PresentedPrompt {
  message: CuratorMessage;
  time: number;
}

export function getAutomaticPrompt(
  event: CuratorEvent,
  assistance: AssistanceMode,
  previous: PresentedPrompt | undefined,
  time: number,
): PresentedPrompt | undefined {
  if (assistance === 'silent' || (assistance === 'discreet' && !discreetEvents.has(event.type))) {
    return;
  }
  const message = getCuratorMessage(event);
  // Compare what the visitor would actually see, even if the event payloads differ.
  if (
    previous &&
    (time - previous.time < PROMPT_INTERVAL_MS ||
      (message.title === previous.message.title && message.text === previous.message.text))
  ) {
    return;
  }
  return { message, time };
}
