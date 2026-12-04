/**
 * Data Detective: the ledger behind the visitor's 2046 index, and its inconsistent copy.
 *
 * Pure and deterministic. The ledger is the same calculation as `computeFuture`, written out as
 * rows: one baseline row per topic (the witnessed index) and one ripple row per erased item and
 * topic it moves. yourIndex(topic) = clamp(Σ points of the topic's rows, 0, 100).
 */
import { TOPIC_IDS, type Deletions, type TopicContent, type TopicId } from '../contracts';
import { TOPICS } from '../content';
import { RIPPLE_SCALE, ripplePoints, validDeletions } from '../domain/future';

export interface LedgerRow {
  /** Stable id: `base:<topic>` or `ripple:<itemId>:<topic>`; a transcription duplicate gets `#copy`. */
  id: string;
  kind: 'baseline' | 'ripple';
  /** The topic whose index this row moves. */
  topic: TopicId;
  points: number;
  /** Ripple rows: the room the erased item came from. */
  fromTopic?: TopicId;
  itemId?: string;
  itemTitle?: string;
  note: string;
}

export const AUDIT_RULE_TEXT =
  'For each topic, the 2046 index is the witnessed baseline plus the points of every erased item that ripples into that topic, kept between 0 and 100. Each ripple weight counts for 60 % of its raw value, rounded, and never less than one point. The overall index is the mean of the seven topics, rounded.';
export const AUDIT_FORMULA = `index(topic) = clamp(baseline(topic) + Σ round(${RIPPLE_SCALE} × ripple(erased item → topic)), 0, 100)`;
export const DUPLICATE_RULE_TEXT =
  'A row is counted twice when the same erased item moves the same topic more than once. Each erased item can move each topic only once, so every repeat after the first is flagged.';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function buildLedger(deletions: Deletions, topics: Record<TopicId, TopicContent> = TOPICS): LedgerRow[] {
  const erased = validDeletions(deletions, topics);
  const rows: LedgerRow[] = [];
  for (const topic of TOPIC_IDS) {
    rows.push({
      id: `base:${topic}`,
      kind: 'baseline',
      topic,
      points: topics[topic].future.baseline,
      note: `Witnessed 2046 baseline for ${topics[topic].name}.`,
    });
  }
  for (const fromTopic of TOPIC_IDS) {
    const item = topics[fromTopic].items.find((candidate) => candidate.id === erased[fromTopic]);
    if (!item) continue;
    for (const topic of TOPIC_IDS) {
      const raw = item.ripple[topic];
      if (raw === undefined || raw === 0) continue;
      const points = ripplePoints(raw);
      rows.push({
        id: `ripple:${item.id}:${topic}`,
        kind: 'ripple',
        topic,
        points,
        fromTopic,
        itemId: item.id,
        itemTitle: item.title,
        note: item.rippleNotes[topic] ?? '',
      });
    }
  }
  return rows;
}

export function indexFromRows(rows: readonly LedgerRow[], topic: TopicId): number {
  const sum = rows.filter((row) => row.topic === topic).reduce((total, row) => total + row.points, 0);
  return clamp(sum, 0, 100);
}

export function overallFromRows(rows: readonly LedgerRow[]): number {
  const total = TOPIC_IDS.reduce((sum, topic) => sum + indexFromRows(rows, topic), 0);
  return Math.round(total / TOPIC_IDS.length);
}

/** The witnessed index uses only the baseline rows. */
export function witnessedFromRows(rows: readonly LedgerRow[], topic: TopicId): number {
  return indexFromRows(rows.filter((row) => row.kind === 'baseline'), topic);
}

export function witnessedOverallFromRows(rows: readonly LedgerRow[]): number {
  return overallFromRows(rows.filter((row) => row.kind === 'baseline'));
}

/** The hurried transcription: the real ledger with its largest ripple row written down twice. */
export function inconsistentCopy(rows: readonly LedgerRow[]): LedgerRow[] {
  let target: LedgerRow | undefined;
  for (const row of rows) {
    if (row.kind !== 'ripple') continue;
    if (!target || Math.abs(row.points) > Math.abs(target.points)) target = row;
  }
  if (!target) return [...rows];
  const copy: LedgerRow[] = [];
  for (const row of rows) {
    copy.push(row);
    if (row === target) copy.push({ ...row, id: `${row.id}#copy` });
  }
  return copy;
}

export interface AnomalyReport {
  rule: string;
  /** Rows counted twice (every occurrence after the first). */
  flagged: LedgerRow[];
}

const rowKey = (row: LedgerRow) => (row.kind === 'baseline' ? `base:${row.topic}` : `ripple:${row.itemId ?? ''}:${row.topic}`);

export function findAnomalies(rows: readonly LedgerRow[]): AnomalyReport {
  const seen = new Set<string>();
  const flagged: LedgerRow[] = [];
  for (const row of rows) {
    const key = rowKey(row);
    if (seen.has(key)) flagged.push(row);
    else seen.add(key);
  }
  return { rule: DUPLICATE_RULE_TEXT, flagged };
}

/** Removes every row counted twice. Never mutates its input. */
export function correct(rows: readonly LedgerRow[]): LedgerRow[] {
  const flagged = new Set(findAnomalies(rows).flagged);
  return rows.filter((row) => !flagged.has(row));
}

/** Used when the visitor has erased nothing yet: the first item of every room. */
export function demoDeletions(topics: Record<TopicId, TopicContent> = TOPICS): Deletions {
  const deletions: Deletions = {};
  for (const topic of TOPIC_IDS) deletions[topic] = topics[topic].items[0].id;
  return deletions;
}

export interface AuditCase {
  /** True when the visitor has erased nothing and the demonstration set is used. */
  demo: boolean;
  deletions: Deletions;
  ledger: LedgerRow[];
  copy: LedgerRow[];
  anomalies: AnomalyReport;
  corrected: LedgerRow[];
  /** The topic the duplicated row moves (planet if there is none). */
  affectedTopic: TopicId;
}

export function buildAuditCase(deletions: Deletions, topics: Record<TopicId, TopicContent> = TOPICS): AuditCase {
  const valid = validDeletions(deletions, topics);
  const demo = Object.keys(valid).length === 0;
  const used = demo ? demoDeletions(topics) : valid;
  const ledger = buildLedger(used, topics);
  const copy = inconsistentCopy(ledger);
  const anomalies = findAnomalies(copy);
  return {
    demo,
    deletions: used,
    ledger,
    copy,
    anomalies,
    corrected: correct(copy),
    affectedTopic: anomalies.flagged[0]?.topic ?? TOPIC_IDS[0],
  };
}
