import { describe, expect, it } from 'vitest';
import { TOPIC_IDS, type Deletions } from '../contracts';
import { TOPICS } from '../content';
import { computeFuture } from '../domain/future';
import { makeEntry, openPending, parseLog } from './audit-log';
import {
  buildAuditCase,
  buildLedger,
  correct,
  findAnomalies,
  inconsistentCopy,
  indexFromRows,
  overallFromRows,
  witnessedOverallFromRows,
} from './ledger';

/** Deterministic pseudo-random erasure sets. */
function erasureSets(count: number): Deletions[] {
  let seed = 7;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const sets: Deletions[] = [{}];
  for (let n = 0; n < count; n += 1) {
    const set: Deletions = {};
    for (const topic of TOPIC_IDS) {
      if (next() < 0.6) set[topic] = TOPICS[topic].items[Math.floor(next() * 4)].id;
    }
    sets.push(set);
  }
  for (let slot = 0; slot < 4; slot += 1) {
    const all: Deletions = {};
    for (const topic of TOPIC_IDS) all[topic] = TOPICS[topic].items[slot].id;
    sets.push(all);
  }
  return sets;
}

describe('ledger', () => {
  it('reproduces computeFuture for many erasure sets', () => {
    for (const deletions of erasureSets(200)) {
      const rows = buildLedger(deletions);
      const report = computeFuture(deletions);
      for (const topic of TOPIC_IDS) {
        expect(indexFromRows(rows, topic)).toBe(report.topics[topic].yourIndex);
      }
      expect(overallFromRows(rows)).toBe(report.yourScore);
      expect(witnessedOverallFromRows(rows)).toBe(report.witnessedScore);
    }
  });

  it('has one baseline row per topic and one ripple row per non-zero contribution', () => {
    const deletions: Deletions = { planet: TOPICS.planet.items[1].id };
    const rows = buildLedger(deletions);
    expect(rows.filter((row) => row.kind === 'baseline')).toHaveLength(7);
    const ripples = rows.filter((row) => row.kind === 'ripple');
    const contributions = TOPIC_IDS.flatMap((topic) => computeFuture(deletions).topics[topic].contributions);
    expect(ripples).toHaveLength(contributions.length);
  });

  it('ignores unknown item ids', () => {
    expect(buildLedger({ planet: 'nope' })).toHaveLength(7);
  });
});

describe('inconsistent copy', () => {
  const deletions: Deletions = { planet: TOPICS.planet.items[0].id, health: TOPICS.health.items[2].id };
  const ledger = buildLedger(deletions);
  const copy = inconsistentCopy(ledger);

  it('duplicates exactly the ripple row with the largest absolute points', () => {
    expect(copy).toHaveLength(ledger.length + 1);
    const max = Math.max(...ledger.filter((row) => row.kind === 'ripple').map((row) => Math.abs(row.points)));
    const { flagged } = findAnomalies(copy);
    expect(flagged).toHaveLength(1);
    expect(Math.abs(flagged[0].points)).toBe(max);
  });

  it('finds no anomaly in the real ledger', () => {
    expect(findAnomalies(ledger).flagged).toHaveLength(0);
  });

  it('correction restores the real ledger without mutating the copy', () => {
    const before = copy.length;
    expect(correct(copy)).toEqual(ledger);
    expect(copy).toHaveLength(before);
  });

  it('the copy differs from the corrected result by the duplicated points (before clamping)', () => {
    const [dup] = findAnomalies(copy).flagged;
    const raw = (rows: typeof copy) => rows.filter((row) => row.topic === dup.topic).reduce((sum, row) => sum + row.points, 0);
    expect(raw(copy) - raw(correct(copy))).toBe(dup.points);
  });
});

describe('audit case', () => {
  it('uses the demonstration set when nothing is erased', () => {
    const audit = buildAuditCase({});
    expect(audit.demo).toBe(true);
    expect(Object.keys(audit.deletions)).toHaveLength(7);
    expect(audit.anomalies.flagged).toHaveLength(1);
    expect(audit.affectedTopic).toBe(audit.anomalies.flagged[0].topic);
  });

  it("uses the visitor's erasures when there are some", () => {
    const audit = buildAuditCase({ sports: TOPICS.sports.items[3].id });
    expect(audit.demo).toBe(false);
    expect(audit.deletions).toEqual({ sports: TOPICS.sports.items[3].id });
  });
});

describe('audit log', () => {
  it('refuses an empty reason', () => {
    expect(makeEntry({ topic: 'planet', original: 1, corrected: 2, decision: 'accepted', reason: '   ' })).toBeNull();
  });

  it('builds an entry with ISO time and trimmed reason', () => {
    const entry = makeEntry(
      { topic: 'overall', original: 60, corrected: 62, decision: 'pending', reason: ' check ' },
      new Date('2026-12-04T05:00:00Z'),
    );
    expect(entry?.at).toBe('2026-12-04T05:00:00.000Z');
    expect(entry?.reason).toBe('check');
  });

  it('parses only valid entries and survives garbage', () => {
    expect(parseLog('not json')).toEqual([]);
    expect(parseLog('[{"id":1}]')).toEqual([]);
  });

  it('a later entry resolves a pending one', () => {
    const pending = makeEntry({ topic: 'planet', original: 1, corrected: 2, decision: 'pending', reason: 'later' });
    if (!pending) throw new Error('entry expected');
    const resolution = makeEntry({ topic: 'planet', original: 1, corrected: 2, decision: 'accepted', reason: 'ok', resolves: pending.id });
    if (!resolution) throw new Error('entry expected');
    expect(openPending([pending])).toEqual([pending]);
    expect(openPending([pending, resolution])).toEqual([]);
  });
});
