/**
 * Answer checking for the field notes. Forgiving on form (case, accents, punctuation, full-width
 * digits, extra words), strict on content: an accepted answer must appear as whole words, so
 * "It says 1846!" matches 1846 but "18460" does not. Pure; no React.
 */

/** Longest input considered; longer text is cut before matching (the input also caps it). */
export const ANSWER_MAX_LENGTH = 200;

/**
 * Lowercase letters and digits separated by single spaces: compatibility-decomposed (NFKD, so
 * "１８４６" becomes "1846"), accents stripped ("à rebours" becomes "a rebours"), and any run of
 * other characters turned into one space.
 */
export function normalizeAnswer(value: string): string {
  return value
    .slice(0, ANSWER_MAX_LENGTH)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** True when one of the accepted answers appears in the input as whole words. Empty never matches. */
export function matchesAnswer(input: string, accepted: readonly string[]): boolean {
  const given = normalizeAnswer(input);
  if (given.length === 0) return false;
  const padded = ` ${given} `;
  return accepted.some((answer) => {
    const expected = normalizeAnswer(answer);
    return expected.length > 0 && padded.includes(` ${expected} `);
  });
}
