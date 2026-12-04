import { canEnterFuture, getCompletedCount, isGalleryComplete } from '@/domain/completion';
import { BUDGET_STEP, BUDGET_TOTAL, GALLERY_IDS, ROUTES, galleryRoute } from '@/domain/constants';
import { getRemaining } from '@/domain/decisions';
import { isGalleryId } from '@/domain/guards';
import type { AssistanceMode, CuratorEvent, GalleryId, Station, VisitorState } from '@/domain/types';
import { getAnomaly } from '@/features/challenges/archive/anomalies';

export interface CuratorMessage {
  title: string;
  text: string;
  /** A link to another page, or a button that runs a registered action (see events.ts). */
  action?: { label: string; href: string } | { label: string; actionId: string };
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

const museumAction = { label: 'Go to the atrium', href: ROUTES.museum };
const councilAction = { label: 'Review credits', href: ROUTES.council };
const futureAction = { label: 'Enter the Hall of Tomorrow', href: ROUTES.future };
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
        text: 'This gallery is recorded in your archive. Choose another in the atrium, or return here later to revise your strategy.',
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
    case 'tour-hint':
      return {
        title: event.hint.title,
        text: event.hint.text,
        action: event.hint.action,
      };
    case 'inactivity':
      return {
        title: 'Find your next step',
        text: event.galleryId
          ? `In ${galleryNames[event.galleryId]}, use the station controls to open an exhibit or visit the decision chamber.`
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
  if (path === ROUTES.museum) {
    return {
      title: 'Choose a gallery',
      text: `You’ve completed ${getCompletedCount(state)} of ${GALLERY_IDS.length} galleries. Choose any gallery on the map or review your shared budget in the Council.`,
      action: councilAction,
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
  if (canEnterFuture(current) && !canEnterFuture(previous)) return { type: 'all-complete' };

  const galleryId = GALLERY_IDS.find(
    (id) => isGalleryComplete(current.galleries[id]) && !isGalleryComplete(previous.galleries[id]),
  );
  if (galleryId) return { type: 'gallery-complete', galleryId };
}

export const PROMPT_INTERVAL_MS = 8_000;
/** Chatty mode lets AURA speak twice as often. */
export const CHATTY_INTERVAL_MS = 4_000;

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
  if (!isWanted(event, assistance)) return;
  const message = getCuratorMessage(event);
  // Clippy mode is the deliberately insistent stop: no pause, no de-duplication.
  if (assistance === 'clippy') return { message, time };
  const interval = assistance === 'chatty' ? CHATTY_INTERVAL_MS : PROMPT_INTERVAL_MS;
  // Compare what the visitor would actually see, even if the event payloads differ.
  // A key tour hint prevents a mistake, so it never waits for the pause.
  const urgent = event.type === 'tour-hint' && event.hint.level === 'key';
  if (
    previous &&
    ((!urgent && time - previous.time < interval) ||
      (message.title === previous.message.title && message.text === previous.message.text))
  ) {
    return;
  }
  return { message, time };
}

/** Which events each frequency stop lets through, from quiet to chatty. */
function isWanted(event: CuratorEvent, assistance: AssistanceMode): boolean {
  if (assistance === 'silent') return false;
  if (event.type === 'tour-hint') {
    const { level } = event.hint;
    if (level === 'chatter') return assistance === 'clippy';
    if (level === 'tip') return assistance !== 'discreet';
    return true;
  }
  if (assistance === 'discreet') return discreetEvents.has(event.type);
  return true;
}
