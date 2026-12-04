import { describe, expect, it } from 'vitest';
import { TOPIC_IDS, type Deletions, type ExhibitItem, type TopicContent, type TopicId } from '../contracts';
import { MUSEUM, TOPICS } from '../content';
import { COLLAPSE_DROP, SAME_BAND, computeFuture, getVerdict, validDeletions } from './future';

type Ripple = Partial<Record<TopicId, number>>;

/** Four items per topic: `${topic}-a` .. `${topic}-d`, each costing its own topic 10. */
function makeTopics(overrides: Record<string, Ripple> = {}): Record<TopicId, TopicContent> {
  const topics = {} as Record<TopicId, TopicContent>;
  for (const id of TOPIC_IDS) {
    const item = (slot: 0 | 1 | 2 | 3, key: string): ExhibitItem => {
      const itemId = `${id}-${key}`;
      const ripple = overrides[itemId] ?? { [id]: -10 };
      return {
        id: itemId,
        topic: id,
        slot,
        era: slot < 2 ? 'past' : 'present',
        year: 2008 + slot * 5,
        yearLabel: String(2008 + slot * 5),
        title: itemId,
        tagline: 't',
        story: 's',
        facts: [],
        sourceNote: 'fixture',
        ifErased: 'e',
        art: { alt: 'a' },
        ripple,
        rippleNotes: Object.fromEntries(Object.keys(ripple).map((topic) => [topic, `note ${itemId} ${topic}`])),
      };
    };
    const milestone = (index: number) => ({
      id: `${id}-2046-m${index}`,
      title: `m${index}`,
      witnessed: `witnessed ${id} ${index}`,
      dependsOn:
        index === 0
          ? [
              { itemId: `${id}-a`, effect: 'delayed' as const, yours: `delayed by ${id}-a` },
              { itemId: 'society-a', effect: 'lost' as const, yours: 'lost by society-a' },
              { itemId: 'health-a', effect: 'diminished' as const, yours: 'diminished by health-a' },
            ]
          : [{ itemId: `${id}-b`, effect: 'lost' as const, yours: `lost by ${id}-b` }],
    });
    topics[id] = {
      id,
      name: id,
      motto: 'm',
      intro: 'i',
      dilemma: 'd',
      items: [item(0, 'a'), item(1, 'b'), item(2, 'c'), item(3, 'd')],
      future: {
        headline: 'h',
        summary: 's',
        baseline: 80,
        milestones: [milestone(0), milestone(1), milestone(2)],
        silverLinings: [{ itemId: 'planet-c', title: 'Calmer minds', yours: 'calm' }],
        verdicts: { better: 'better!', same: 'same!', worse: 'worse!', collapsed: 'collapsed!' },
      },
    };
  }
  return topics;
}

describe('computeFuture with fixtures', () => {
  it('without erasures your 2046 equals the witnessed one', () => {
    const report = computeFuture({}, makeTopics(), 1);
    expect(report.divergence).toBe(0);
    expect(report.archetype.id).toBe(MUSEUM.archetypes.echo.id);
    expect(report.decided).toBe(0);
    expect(report.complete).toBe(false);
    expect(report.witnessedScore).toBe(80);
    expect(report.yourScore).toBe(80);
    for (const topic of TOPIC_IDS) {
      const future = report.topics[topic];
      expect(future.yourIndex).toBe(future.witnessedIndex);
      expect(future.delta).toBe(0);
      expect(future.verdict).toBe('same');
      expect(future.contributions).toEqual([]);
      expect(future.silverLinings).toEqual([]);
      expect(future.milestones.every((m) => m.status === 'intact' && m.yours === m.witnessed)).toBe(true);
    }
  });

  it('one erasure moves other topics too', () => {
    const topics = makeTopics({ 'planet-a': { planet: -10, society: -5, health: 4 } });
    const report = computeFuture({ planet: 'planet-a' }, topics, 1);
    expect(report.topics.planet.yourIndex).toBe(70);
    expect(report.topics.society.yourIndex).toBe(75);
    expect(report.topics.health.yourIndex).toBe(84);
    expect(report.topics.culture.yourIndex).toBe(80);
    expect(report.topics.society.contributions).toEqual([
      { itemId: 'planet-a', itemTitle: 'planet-a', fromTopic: 'planet', points: -5, note: 'note planet-a society' },
    ]);
    expect(report.topics.society.delta).toBe(-5);
    expect(report.decided).toBe(1);
    expect(report.divergence).toBeGreaterThan(0);
  });

  it('sums contributions from several erasures', () => {
    const topics = makeTopics({ 'planet-a': { planet: -10, society: -5 }, 'health-b': { health: -10, society: -7 } });
    const report = computeFuture({ planet: 'planet-a', health: 'health-b' }, topics, 1);
    expect(report.topics.society.yourIndex).toBe(68);
    expect(report.topics.society.contributions).toHaveLength(2);
  });

  it('clamps the index to 0..100', () => {
    const topics = makeTopics({ 'planet-a': { planet: -100, society: 50 } });
    const report = computeFuture({ planet: 'planet-a' }, topics, 1);
    expect(report.topics.planet.yourIndex).toBe(0);
    expect(report.topics.planet.delta).toBe(-80);
    expect(report.topics.society.yourIndex).toBe(100);
  });

  it('verdict bands switch at their edges', () => {
    expect(getVerdict(SAME_BAND)).toBe('better');
    expect(getVerdict(SAME_BAND - 1)).toBe('same');
    expect(getVerdict(0)).toBe('same');
    expect(getVerdict(-SAME_BAND + 1)).toBe('same');
    expect(getVerdict(-SAME_BAND)).toBe('worse');
    expect(getVerdict(-COLLAPSE_DROP + 1)).toBe('worse');
    expect(getVerdict(-COLLAPSE_DROP)).toBe('collapsed');
  });

  it('uses the verdict text of the verdict', () => {
    const topics = makeTopics({ 'planet-a': { planet: -25, society: 3 } });
    const report = computeFuture({ planet: 'planet-a' }, topics, 1);
    expect(report.topics.planet.verdict).toBe('collapsed');
    expect(report.topics.planet.verdictText).toBe('collapsed!');
    expect(report.topics.society.verdict).toBe('better');
    expect(report.topics.society.verdictText).toBe('better!');
  });

  it('the most severe milestone effect wins', () => {
    const topics = makeTopics();
    const one = computeFuture({ planet: 'planet-a' }, topics, 1).topics.planet.milestones[0];
    expect(one.status).toBe('delayed');
    expect(one.causeItemId).toBe('planet-a');

    const two = computeFuture({ planet: 'planet-a', health: 'health-a' }, topics, 1).topics.planet.milestones[0];
    expect(two.status).toBe('diminished');
    expect(two.causeItemId).toBe('health-a');

    const three = computeFuture({ planet: 'planet-a', health: 'health-a', society: 'society-a' }, topics, 1).topics.planet
      .milestones[0];
    expect(three.status).toBe('lost');
    expect(three.yours).toBe('lost by society-a');
    expect(three.witnessed).toBe('witnessed planet 0');
  });

  it('silver linings appear only when their item is erased', () => {
    const topics = makeTopics();
    expect(computeFuture({ planet: 'planet-b' }, topics, 1).topics.health.silverLinings).toEqual([]);
    const lined = computeFuture({ planet: 'planet-c' }, topics, 1).topics.health.silverLinings;
    expect(lined.map((lining) => lining.itemId)).toEqual(['planet-c']);
  });

  it('ignores unknown and misfiled ids', () => {
    const topics = makeTopics();
    const bad: Deletions = { planet: 'nope', society: 'planet-a', health: 'health-a' };
    expect(validDeletions(bad, topics)).toEqual({ health: 'health-a' });
    const report = computeFuture(bad, topics, 1);
    expect(report.decided).toBe(1);
    expect(report.topics.planet.yourIndex).toBe(80);
    expect(report.topics.society.yourIndex).toBe(80);
    expect(report.topics.health.yourIndex).toBe(70);
  });

  it('is deterministic', () => {
    const topics = makeTopics({ 'planet-a': { planet: -10, society: -5 } });
    const deletions: Deletions = { planet: 'planet-a', culture: 'culture-c' };
    expect(computeFuture(deletions, topics, 1)).toEqual(computeFuture({ ...deletions }, topics, 1));
  });

  it('is complete once all seven rooms are decided', () => {
    const topics = makeTopics();
    const all: Deletions = Object.fromEntries(TOPIC_IDS.map((topic) => [topic, `${topic}-b`]));
    const report = computeFuture(all, topics, 1);
    expect(report.complete).toBe(true);
    expect(report.decided).toBe(7);
    expect(report.yourScore).toBe(70);
    expect(report.divergence).toBe(33);
    expect(report.archetype.id).toBe(MUSEUM.archetypes.planet.id);
  });

  it('names the timeline after the topic that fell furthest', () => {
    const topics = makeTopics({ 'planet-a': { planet: -10, health: -20 } });
    const report = computeFuture({ planet: 'planet-a' }, topics, 1);
    expect(report.archetype.id).toBe(MUSEUM.archetypes.health.id);
  });

  it('is brighter when the visitor gains overall', () => {
    const topics = makeTopics({ 'planet-a': { planet: 40, society: 40, health: 40, technology: 40 } });
    const report = computeFuture({ planet: 'planet-a' }, topics, 1);
    expect(report.yourScore).toBeGreaterThan(report.witnessedScore);
    expect(report.archetype.id).toBe(MUSEUM.archetypes.brighter.id);
  });
});

describe('computeFuture with the real topics', () => {
  it('no erasures: echo, zero divergence, indices equal baselines', () => {
    const report = computeFuture({});
    expect(report.divergence).toBe(0);
    expect(report.archetype.id).toBe(MUSEUM.archetypes.echo.id);
    for (const topic of TOPIC_IDS) expect(report.topics[topic].yourIndex).toBe(TOPICS[topic].future.baseline);
  });

  it('every single erasure keeps all indices in 0..100 and hurts its own topic', () => {
    for (const topic of TOPIC_IDS) {
      for (const item of TOPICS[topic].items) {
        const report = computeFuture({ [topic]: item.id });
        expect(report.topics[topic].delta).toBeLessThan(0);
        for (const other of TOPIC_IDS) {
          expect(report.topics[other].yourIndex).toBeGreaterThanOrEqual(0);
          expect(report.topics[other].yourIndex).toBeLessThanOrEqual(100);
        }
        expect(report.divergence).toBeGreaterThan(0);
        expect(report.divergence).toBeLessThanOrEqual(100);
      }
    }
  });

  it('erasing the first item everywhere is complete and not an echo', () => {
    const all: Deletions = Object.fromEntries(TOPIC_IDS.map((topic) => [topic, TOPICS[topic].items[0].id]));
    const report = computeFuture(all);
    expect(report.complete).toBe(true);
    expect(report.archetype.id).not.toBe(MUSEUM.archetypes.echo.id);
  });
});
