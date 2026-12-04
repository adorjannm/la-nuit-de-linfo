import { canEnterFuture, isGalleryComplete } from '@/domain/completion';
import { GALLERY_IDS, ROUTES } from '@/domain/constants';
import type { AssistanceMode, CuratorEvent, VisitorState } from '@/domain/types';

export interface CuratorMessage {
  title: string;
  text: string;
  /** A link to another page, or a button that runs a registered action (see events.ts). */
  action?: { label: string; href: string } | { label: string; actionId: string };
}

/** The one thing AURA offers on a page that is not the tour: the way back into the building. */
const backToMuseum = { label: 'Back to the museum', href: ROUTES.entrance };

const BACK_HELP: CuratorMessage = {
  title: 'The museum is this way',
  text: 'This page is outside the building. The seven rooms and the Hall of Tomorrow are in the museum.',
  action: backToMuseum,
};

/**
 * AURA's lines. In the tour she speaks through `tour-hint` events, whose text comes from the tour
 * itself. The other event types belong to pages that no longer exist; they stay in the shared
 * `CuratorEvent` type, so each still gets a line, and every such line points back to the museum.
 */
export function getCuratorMessage(event: CuratorEvent): CuratorMessage {
  switch (event.type) {
    case 'welcome':
      return {
        title: 'Welcome to MUSEUM 2046',
        text: 'I’m AURA, the museum’s guide. Seven rooms of real achievements lead to the Hall of Tomorrow. Ask me whenever you want a hint.',
      };
    case 'tour-hint':
      return {
        title: event.hint.title,
        text: event.hint.text,
        action: event.hint.action,
      };
    case 'exhibit-open':
      return {
        title: 'Take your time',
        text: 'Every exhibit from 2006 to 2026 is real, and its source is listed on the Sources page.',
      };
    case 'gallery-enter':
    case 'insufficient-credits':
    case 'gallery-complete':
    case 'all-complete':
    case 'future-enter':
    case 'anomaly-found':
    case 'inactivity':
      return BACK_HELP;
  }
}

/** Only the tour's own page greets the visitor; the information pages stay quiet. */
export function getRouteEvent(path: string): CuratorEvent | undefined {
  if (path === ROUTES.entrance) return { type: 'welcome' };
}

/** What AURA says when asked for help on a page that is not the tour: one line, back to `/`. */
export function getManualHelp(path: string, state?: VisitorState): CuratorMessage {
  // The mascot still passes the old visit state; no remaining page needs it.
  void state;
  if (path === ROUTES.entrance) return getCuratorMessage({ type: 'welcome' });
  return BACK_HELP;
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
