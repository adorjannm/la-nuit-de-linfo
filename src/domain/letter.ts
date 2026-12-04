/**
 * Pure letter template (TECHNICAL_SPEC.md §5). No React or Zustand imports. Owned by D7.
 * The letter is assembled from authored `letterFragment` and tier descriptions only; it never
 * invents facts. Output is plain text: render each string as text, never as HTML.
 */
import { BUDGET_TOTAL, GALLERY_IDS } from './constants';
import type { Outcome } from './types';

export interface Letter {
  salutation: string;
  paragraphs: string[];
  closing: string;
}

export const LETTER_SALUTATION = 'Dear visitor of 2026,';
export const LETTER_CLOSING = 'With gratitude, from the archive of 2046 — AURA';
export const LETTER_CAVEAT =
  'Everything described here is a possible 2046 scenario, not a prediction. ' +
  'It follows from the choices you made in the museum and from illustrative rules, ' +
  'not from calibrated forecasts.';

function joinSentences(...parts: string[]): string {
  return parts
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(' ');
}

function introParagraph(outcomes: readonly Outcome[]): string {
  const spent = outcomes.reduce((sum, outcome) => sum + outcome.investment, 0);
  const galleries = outcomes.length === 1 ? 'one gallery' : `${outcomes.length} galleries`;
  return joinSentences(
    'I am writing to you from the world your choices helped imagine.',
    `You chose a path in ${galleries} and invested ${spent} of your ${BUDGET_TOTAL} fictional credits.`,
    'This is what became of them.',
  );
}

function galleryOrder(outcome: Outcome): number {
  return GALLERY_IDS.indexOf(outcome.galleryId);
}

/**
 * Builds the personalized letter: an introduction, one paragraph per outcome in Hall order
 * (its letter fragment followed by its investment-tier description), and a scenario caveat.
 * Deterministic and side-effect free; the input array is not mutated.
 */
export function buildLetter(outcomes: readonly Outcome[]): Letter {
  const ordered = [...outcomes].sort((a, b) => galleryOrder(a) - galleryOrder(b));
  const galleryParagraphs = ordered
    .map((outcome) => joinSentences(outcome.scenario.letterFragment, outcome.description))
    .filter((paragraph) => paragraph.length > 0);

  return {
    salutation: LETTER_SALUTATION,
    paragraphs: [introParagraph(ordered), ...galleryParagraphs, LETTER_CAVEAT],
    closing: LETTER_CLOSING,
  };
}
