/**
 * The decision engine: pure and deterministic. Turns the visitor's erasures into their 2046 and
 * compares it with the witnessed 2046, which is fixed content.
 *
 * Rule: yourIndex(topic) = clamp(baseline(topic) + Σ ripplePoints(ripple(erased item)[topic]), 0, 100).
 * Every erased item can move every topic, so a choice in one room shows up in the others.
 */
import {
  TOPIC_IDS,
  type Deletions,
  type FutureReport,
  type MilestoneEffect,
  type MilestoneOutcome,
  type RippleContribution,
  type TimelineArchetype,
  type TopicContent,
  type TopicFuture,
  type TopicId,
  type Verdict,
} from '../contracts';
import { MUSEUM, TOPICS } from '../content';

/** Index points within which two futures read as "the same". */
export const SAME_BAND = 3;
/** A topic that loses more than this is "collapsed". */
export const COLLAPSE_DROP = 25;
/** Mean absolute drift (in index points) that reads as 100 % divergence. */
export const FULL_DIVERGENCE = 30;

/**
 * Every ripple is damped before it counts. Seven erasures hit each topic from several rooms at
 * once; undamped, they would flatten every future. The content keeps the curators' raw weights.
 */
export const RIPPLE_SCALE = 0.6;

/** The index points a raw ripple weight is worth. A real effect never rounds down to nothing. */
export function ripplePoints(raw: number, scale: number = RIPPLE_SCALE): number {
  const scaled = Math.round(raw * scale);
  return scaled === 0 ? Math.sign(raw) : scaled;
}

const SEVERITY: Record<MilestoneEffect, number> = { delayed: 1, diminished: 2, lost: 3 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function getVerdict(delta: number): Verdict {
  if (delta >= SAME_BAND) return 'better';
  if (delta > -SAME_BAND) return 'same';
  if (delta > -COLLAPSE_DROP) return 'worse';
  return 'collapsed';
}

/** Erased item ids that really belong to the topic they are filed under. */
export function validDeletions(deletions: Deletions, topics: Record<TopicId, TopicContent> = TOPICS): Deletions {
  const valid: Deletions = {};
  for (const topic of TOPIC_IDS) {
    const itemId = deletions[topic];
    if (itemId !== undefined && topics[topic].items.some((item) => item.id === itemId)) valid[topic] = itemId;
  }
  return valid;
}

function topicFuture(topic: TopicId, erased: Deletions, topics: Record<TopicId, TopicContent>, scale: number): TopicFuture {
  const content = topics[topic];
  const erasedIds = new Set(Object.values(erased));

  const contributions: RippleContribution[] = [];
  for (const fromTopic of TOPIC_IDS) {
    const item = topics[fromTopic].items.find((candidate) => candidate.id === erased[fromTopic]);
    const raw = item?.ripple[topic];
    if (!item || raw === undefined || raw === 0) continue;
    contributions.push({
      itemId: item.id,
      itemTitle: item.title,
      fromTopic,
      points: ripplePoints(raw, scale),
      note: item.rippleNotes[topic] ?? '',
    });
  }

  const witnessedIndex = content.future.baseline;
  const yourIndex = clamp(witnessedIndex + contributions.reduce((sum, entry) => sum + entry.points, 0), 0, 100);
  const delta = yourIndex - witnessedIndex;

  const milestones = content.future.milestones.map((milestone): MilestoneOutcome => {
    const cause = milestone.dependsOn
      .filter((dependency) => erasedIds.has(dependency.itemId))
      .sort((a, b) => SEVERITY[b.effect] - SEVERITY[a.effect])[0];
    return cause
      ? { id: milestone.id, title: milestone.title, status: cause.effect, witnessed: milestone.witnessed, yours: cause.yours, causeItemId: cause.itemId }
      : { id: milestone.id, title: milestone.title, status: 'intact', witnessed: milestone.witnessed, yours: milestone.witnessed };
  });

  const verdict = getVerdict(delta);
  return {
    topic,
    witnessedIndex,
    yourIndex,
    delta,
    contributions,
    milestones,
    silverLinings: (content.future.silverLinings ?? []).filter((lining) => erasedIds.has(lining.itemId)),
    verdict,
    verdictText: content.future.verdicts[verdict],
  };
}

/**
 * The one erasure the museum does not forgive: its ripple reaches every room (see the content),
 * and the timeline it leaves has its own name. A deliberate joke, kept in the open.
 */
export const UNFORGIVABLE_ITEM = 'sports-messi-world-cup';
const UNFORGIVABLE: TimelineArchetype = {
  id: 'unforgivable',
  title: 'The Final That Never Was',
  description: 'You erased the 2022 World Cup final. Somehow every room felt it.',
};

function pickArchetype(
  report: Pick<FutureReport, 'topics' | 'divergence' | 'witnessedScore' | 'yourScore'>,
  erased: Deletions,
): TimelineArchetype {
  if (erased.sports === UNFORGIVABLE_ITEM) return UNFORGIVABLE;
  if (report.divergence < 8) return MUSEUM.archetypes.echo;
  if (report.yourScore > report.witnessedScore) return MUSEUM.archetypes.brighter;
  // The topic that fell furthest names the timeline; ties go to the earlier room.
  let worst: TopicId = TOPIC_IDS[0];
  for (const topic of TOPIC_IDS) {
    if (report.topics[topic].delta < report.topics[worst].delta) worst = topic;
  }
  return MUSEUM.archetypes[worst];
}

/** The whole comparison. Safe with partial or invalid input: unknown item ids are ignored. */
export function computeFuture(
  deletions: Deletions,
  topics: Record<TopicId, TopicContent> = TOPICS,
  scale: number = RIPPLE_SCALE,
): FutureReport {
  const erased = validDeletions(deletions, topics);
  const perTopic = {} as Record<TopicId, TopicFuture>;
  for (const topic of TOPIC_IDS) perTopic[topic] = topicFuture(topic, erased, topics, scale);

  const futures = TOPIC_IDS.map((topic) => perTopic[topic]);
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const witnessedScore = Math.round(mean(futures.map((future) => future.witnessedIndex)));
  const yourScore = Math.round(mean(futures.map((future) => future.yourIndex)));
  const drift = mean(futures.map((future) => Math.abs(future.delta)));
  const divergence = clamp(Math.round((drift / FULL_DIVERGENCE) * 100), 0, 100);
  const decided = Object.keys(erased).length;

  const partial = { topics: perTopic, witnessedScore, yourScore, divergence };
  return { ...partial, complete: decided === TOPIC_IDS.length, decided, archetype: pickArchetype(partial, erased) };
}
