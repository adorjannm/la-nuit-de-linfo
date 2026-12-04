/**
 * Pure letter template (docs/decision-chamber.md). No React or Zustand imports. Owned by D7.
 * The letter is assembled from authored timeline texts only; it never invents facts.
 * Output is plain text: render each string as text, never as HTML.
 */
import { GALLERY_IDS } from './constants';
import type { GalleryFuture } from './timeline';

export interface Letter {
  salutation: string;
  paragraphs: string[];
  closing: string;
}

export const LETTER_SALUTATION = 'Dear visitor of 2026,';
export const LETTER_CLOSING = 'With gratitude, from the archive of 2046 — AURA';
export const LETTER_CAVEAT =
  'Everything described here is a possible 2046 scenario, not a prediction. ' +
  'It follows from the moments you chose to erase and from authored, illustrative texts, ' +
  'not from calibrated forecasts.';

function joinSentences(...parts: string[]): string {
  return parts
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(' ');
}

/** "a, b and c" */
function listNames(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function galleryOrder(future: GalleryFuture): number {
  return GALLERY_IDS.indexOf(future.galleryId);
}

function introParagraph(ordered: readonly GalleryFuture[]): string {
  const count = ordered.length === 1 ? 'one moment' : `${ordered.length} moments`;
  return joinSentences(
    'I am writing to you from the world your choices rewrote.',
    `In the Decision Chamber you erased ${count} from history: ${listNames(ordered.map((f) => f.erased.title))}.`,
    'Each of them took its gifts and its costs with it. This is what remained.',
  );
}

/**
 * Builds the personalized letter: an introduction naming the erased items, one paragraph per
 * gallery in Hall order (the erased item and its "2046 without it" text), and the caveat.
 * Deterministic and side-effect free; the input array is not mutated.
 */
export function buildLetter(futures: readonly GalleryFuture[]): Letter {
  const ordered = [...futures].sort((a, b) => galleryOrder(a) - galleryOrder(b));
  const galleryParagraphs = ordered
    .map((future) =>
      joinSentences(`Without ${future.erased.title} (${future.erased.yearLabel}):`, future.description),
    )
    .filter((paragraph) => paragraph.length > 0);

  return {
    salutation: LETTER_SALUTATION,
    paragraphs: [introParagraph(ordered), ...galleryParagraphs, LETTER_CAVEAT],
    closing: LETTER_CLOSING,
  };
}
