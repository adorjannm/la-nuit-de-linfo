import { describe, expect, it } from 'vitest';
import { getAnomaly } from './anomalies';
import { ANSWER_MAX_LENGTH, matchesAnswer, normalizeAnswer } from './answers';

const answersFor = (id: string) => getAnomaly(id)?.answers ?? [];

describe('normalizeAnswer', () => {
  it('folds case, accents, punctuation, apostrophes and full-width digits', () => {
    expect(normalizeAnswer('  À l’ENVERS !! ')).toBe('a l envers');
    expect(normalizeAnswer('dix-huit cent quarante-six')).toBe('dix huit cent quarante six');
    expect(normalizeAnswer('１８４６')).toBe('1846');
    expect(normalizeAnswer('“You were here”')).toBe('you were here');
  });

  it('caps very long input', () => {
    expect(normalizeAnswer('a'.repeat(ANSWER_MAX_LENGTH + 50))).toHaveLength(ANSWER_MAX_LENGTH);
  });
});

describe('matchesAnswer', () => {
  it('accepts answers inside a sentence, in English or French', () => {
    expect(matchesAnswer('It says 1846!', answersFor('planet-archive-number'))).toBe(true);
    expect(matchesAnswer('１８４６', answersFor('planet-archive-number'))).toBe(true);
    expect(matchesAnswer('Elle tourne à rebours', answersFor('atrium-clock'))).toBe(true);
    expect(matchesAnswer('it runs BACKWARDS', answersFor('atrium-clock'))).toBe(true);
    expect(matchesAnswer('you were here!', answersFor('atrium-floor-plan'))).toBe(true);
    expect(matchesAnswer('Vous étiez ici, dans le Hall', answersFor('atrium-floor-plan'))).toBe(true);
    expect(matchesAnswer('twenty forty-seven', answersFor('council-ledger'))).toBe(true);
  });

  it('matches whole words only', () => {
    expect(matchesAnswer('18460', answersFor('planet-archive-number'))).toBe(false);
    expect(matchesAnswer('20470', answersFor('council-ledger'))).toBe(false);
    expect(matchesAnswer('backwardsly', answersFor('atrium-clock'))).toBe(false);
  });

  it('rejects the place alone, empty input and punctuation only', () => {
    expect(matchesAnswer('Hall of Tomorrow', answersFor('atrium-floor-plan'))).toBe(false);
    expect(matchesAnswer('', answersFor('council-ledger'))).toBe(false);
    expect(matchesAnswer('  ?! ', answersFor('council-ledger'))).toBe(false);
    expect(matchesAnswer('anything', [])).toBe(false);
  });
});
