import {
  canEnterChamber,
  canEnterFuture,
  getCompletedCount,
  isGalleryComplete,
} from '@/domain/completion';
import { GALLERY_IDS, ROUTES, galleryRoute } from '@/domain/constants';
import { isGalleryId } from '@/domain/guards';
import { countValidErasures, getMissingErasures } from '@/domain/timeline';
import type { AssistanceMode, CuratorEvent, GalleryId, Station, VisitorState } from '@/domain/types';
import { getAnomaly } from '@/features/challenges/archive/anomalies';
import { TIMELINES } from '@/features/decision/timeline-registry';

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
    text: 'Notice what is already in use and what still needs work. That gap will help you weigh what each moment gave us and what it cost.',
  },
  future: {
    title: 'Explore a possible 2046',
    text: 'This exhibit is a fictional scenario, not a prediction. Your own 2046 will come from the moments you erase in the Decision Chamber.',
  },
};

const museumAction = { label: 'Go to the atrium', href: ROUTES.museum };
const chamberAction = { label: 'Open the Decision Chamber', href: ROUTES.council };
const fieldNotesAction = { label: 'Open your field notes', href: ROUTES.archive };

export function getCuratorMessage(event: CuratorEvent): CuratorMessage {
  switch (event.type) {
    case 'welcome':
      return {
        title: 'Welcome, time traveler',
        text: 'I’m AURA, your curator from 2046. Begin in the atrium and choose any of the six galleries to help reconstruct our archive.',
        action: museumAction,
      };
    case 'gallery-enter':
      return {
        title: `Welcome to ${galleryNames[event.galleryId]}`,
        text: 'Open the past and present exhibits to complete this gallery. Once all six are complete, the Decision Chamber opens.',
      };
    case 'exhibit-open':
      return stationGuidance[event.station];
    case 'insufficient-credits':
      // Deprecated: credits left the visitor flow and nothing emits this event any more.
      return {
        title: 'The Decision Chamber',
        text: 'Erase exactly one moment per gallery, then confirm your six choices.',
        action: chamberAction,
      };
    case 'gallery-complete':
      return {
        title: `${galleryNames[event.galleryId]} complete`,
        text: 'This gallery is recorded in your archive. Choose another in the atrium.',
        action: museumAction,
      };
    case 'all-complete':
      return {
        title: 'The Decision Chamber is open',
        text: 'Your six galleries are complete. In the Decision Chamber, erase one moment from each timeline: your 2046 will grow from those six choices.',
        action: chamberAction,
      };
    case 'future-enter':
      return {
        title: 'Look back from 2046',
        text: 'Read the 2046 your six erasures made, then reveal my original future to compare. When you’re ready, take a letter from this possible future with you.',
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
          ? `In ${galleryNames[event.galleryId]}, use the station controls to open an exhibit.`
          : 'The atrium shows the six galleries. You can choose any of them to continue.',
        action: event.galleryId ? undefined : museumAction,
      };
  }
}

export function getRouteEvent(path: string): CuratorEvent | undefined {
  if (path === ROUTES.entrance || path === ROUTES.museum) return { type: 'welcome' };
  if (path === ROUTES.future) return { type: 'future-enter' };

  const galleryId = path.split('/')[2];
  if (isGalleryId(galleryId) && path === galleryRoute(galleryId)) {
    return { type: 'gallery-enter', galleryId };
  }
}

export function getManualHelp(path: string, state: VisitorState): CuratorMessage {
  if (path === ROUTES.council) {
    if (!canEnterChamber(state)) {
      return {
        title: 'Visit every gallery first',
        text: `You’ve completed ${getCompletedCount(state)} of ${GALLERY_IDS.length} galleries. The chamber opens once you have opened the past and present exhibits of all six.`,
        action: museumAction,
      };
    }
    const chosen = countValidErasures(state.erasures, TIMELINES);
    const missing = getMissingErasures(state.erasures, TIMELINES).map((id) => galleryNames[id]);
    return {
      title: 'Rewrite the timeline',
      text:
        `Erase exactly one moment in each gallery: its benefits and its costs both disappear from your 2046. ` +
        (missing.length > 0
          ? `You have chosen ${chosen} of ${GALLERY_IDS.length}. Still to choose: ${missing.join(', ')}.`
          : 'All six are chosen. Confirm them to open the Hall of Tomorrow; you can still change your mind before.'),
    };
  }
  if (path === ROUTES.future || path === ROUTES.letter) {
    if (!canEnterFuture(state)) {
      return canEnterChamber(state)
        ? {
            title: 'One step left',
            text: 'Erase one moment per gallery in the Decision Chamber and confirm your six choices to unlock the Hall and letter.',
            action: chamberAction,
          }
        : {
            title: 'Finish your collection',
            text: `You’ve completed ${getCompletedCount(state)} of ${GALLERY_IDS.length} galleries. Open the past and present exhibits in each, then confirm your erasures in the Decision Chamber.`,
            action: museumAction,
          };
    }
    if (path === ROUTES.future) return getCuratorMessage({ type: 'future-enter' });
    return {
      title: 'Keep your letter',
      text: 'Use the letter’s print option to keep a copy of the future you explored.',
    };
  }
  if (path === ROUTES.museum) {
    return {
      title: 'Choose a gallery',
      text: `You’ve completed ${getCompletedCount(state)} of ${GALLERY_IDS.length} galleries. Choose any gallery on the map; after all six, the Decision Chamber opens.`,
      action: chamberAction,
    };
  }
  const routeEvent = getRouteEvent(path);
  if (routeEvent) return getCuratorMessage(routeEvent);
  return {
    title: 'Explore the museum',
    text: 'Open the atrium to find the museum’s six galleries and pick up your visit.',
    action: museumAction,
  };
}

export function getCompletionEvent(
  previous: VisitorState,
  current: VisitorState,
): CuratorEvent | undefined {
  if (previous.galleries === current.galleries) return;
  if (canEnterChamber(current) && !canEnterChamber(previous)) return { type: 'all-complete' };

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
