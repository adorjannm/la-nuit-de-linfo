import { describe, expect, it } from 'vitest';
import { canEnterFuture, getCompletedCount } from '@/domain/completion';
import { ROUTES } from '@/domain/constants';
import { getSpent } from '@/domain/decisions';
import { isStableId } from '@/domain/guards';
import { createVisitorStore } from '@/state/visitor-store';
import {
  ANOMALY_IDS,
  ARCHIVE_ANOMALIES,
  FINAL_NOTE,
  countFoundAnomalies,
  getAnomaly,
  isAnomalyId,
} from './anomalies';
import { matchesAnswer } from './answers';

describe('archive anomalies', () => {
  it('has four unique, stable IDs that name a place rather than an answer', () => {
    expect(new Set(ANOMALY_IDS).size).toBe(4);
    for (const id of ANOMALY_IDS) {
      expect(isStableId(id)).toBe(true);
      expect(id).not.toMatch(/1846|2047|backward|were-here/);
    }
    expect(ARCHIVE_ANOMALIES.map((anomaly) => anomaly.id)).toEqual([...ANOMALY_IDS]);
  });

  it('accepts each listed answer for its own fault', () => {
    for (const anomaly of ARCHIVE_ANOMALIES) {
      expect(anomaly.answers.length).toBeGreaterThan(0);
      for (const answer of anomaly.answers) expect(matchesAnswer(answer, anomaly.answers)).toBe(true);
    }
  });

  it('keeps clues, hints and questions free of answers and gives AURA a distinct line for each fault', () => {
    for (const anomaly of ARCHIVE_ANOMALIES) {
      for (const text of [anomaly.clue, anomaly.hint, anomaly.question]) {
        expect(matchesAnswer(text, anomaly.answers)).toBe(false);
      }
    }
    expect(new Set(ARCHIVE_ANOMALIES.map((anomaly) => anomaly.aura.title)).size).toBe(4);
    expect(new Set(ARCHIVE_ANOMALIES.map((anomaly) => anomaly.aura.text)).size).toBe(4);
  });

  it('accepts natural English and French phrasings but not near misses', () => {
    const accepts = (id: string, input: string) => matchesAnswer(input, getAnomaly(id)?.answers ?? []);
    expect(accepts('planet-archive-number', 'Eighteen hundred and forty-six')).toBe(true);
    expect(accepts('atrium-clock', 'It is counting down')).toBe(true);
    expect(accepts('atrium-clock', 'Elle compte à rebours')).toBe(true);
    expect(accepts('atrium-clock', 'Elle tourne en arrière')).toBe(true);
    expect(accepts('atrium-clock', 'L’horloge recule')).toBe(true);
    expect(accepts('atrium-clock', 'It counts downwards')).toBe(true);
    expect(accepts('council-ledger', 'Two thousand and forty-seven')).toBe(true);
    expect(accepts('atrium-floor-plan', 'I was here, in the Hall')).toBe(true);
    expect(accepts('atrium-floor-plan', 'Vous étiez ici')).toBe(true);
    expect(accepts('atrium-floor-plan', "J'étais là, dans le Hall")).toBe(true);
    expect(accepts('atrium-floor-plan', 'Nous étions ici')).toBe(true);

    expect(accepts('planet-archive-number', '2046')).toBe(false);
    expect(accepts('atrium-clock', 'It runs fast')).toBe(false);
    expect(accepts('atrium-clock', 'It is slow')).toBe(false);
    expect(accepts('council-ledger', '2046')).toBe(false);
    expect(accepts('atrium-floor-plan', 'You are here')).toBe(false);
    // Without accents "là" reads as "la": naming the room must still fail.
    expect(accepts('atrium-floor-plan', 'C’était la salle verrouillée')).toBe(false);
  });

  it('points every card to a page that exists without completing the visit', () => {
    const reachable = new Set<string>([ROUTES.entrance, ROUTES.council, '/rooms/planet/']);
    for (const anomaly of ARCHIVE_ANOMALIES) expect(reachable.has(anomaly.href)).toBe(true);
  });

  it('looks up IDs safely and counts distinct known finds only', () => {
    expect(getAnomaly('council-ledger')?.question).toMatch(/year/);
    expect(getAnomaly('anomaly-1')).toBeUndefined();
    expect(isAnomalyId('atrium-clock')).toBe(true);
    expect(isAnomalyId('Atrium-Clock')).toBe(false);
    expect(countFoundAnomalies(['anomaly-1', 'atrium-clock', 'atrium-clock'])).toBe(1);
    expect(countFoundAnomalies(['x', ...ANOMALY_IDS])).toBe(4);
  });

  it('closes the mystery: the notes were written in 2047 by the visitor', () => {
    expect(FINAL_NOTE).toMatch(/2047/);
    expect(FINAL_NOTE).toMatch(/these field notes are yours/);
  });

  it('is accepted by the visitor store without touching progress or budget', async () => {
    const store = createVisitorStore({ getStorage: () => null });
    await store.persist.rehydrate();
    const before = store.getState().galleries;
    for (const id of ANOMALY_IDS) store.getState().findAnomaly(id);

    const state = store.getState();
    expect(state.foundAnomalies).toEqual([...ANOMALY_IDS]);
    expect(state.galleries).toBe(before);
    expect(getCompletedCount(state)).toBe(0);
    expect(canEnterFuture(state)).toBe(false);
    expect(getSpent(state)).toBe(0);

    state.resetVisit();
    expect(store.getState().foundAnomalies).toEqual([]);
  });
});
