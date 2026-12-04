import { describe, expect, it } from 'vitest';
import { UNFORGIVABLE_ITEM, ripplePoints } from '../domain/future';
import { TOPIC_IDS, type TopicContent, type TopicId } from '../contracts';
import { ALL_ITEMS, TOPICS } from './index';

const ITEM_IDS = new Set(ALL_ITEMS.map((item) => item.id));

/** The 28 fixed ids of docs/emergency/CONTENT_BRIEF.md. */
const FIXED_IDS: Record<TopicId, string[]> = {
  planet: ['planet-seed-vault', 'planet-paris-agreement', 'planet-cheap-solar', 'planet-30x30'],
  society: ['society-mobile-money', 'society-billion-network', 'society-gdpr', 'society-remote-work'],
  health: ['health-hpv-vaccine', 'health-crispr', 'health-mrna-vaccines', 'health-malaria-vaccine'],
  technology: ['technology-smartphone', 'technology-deep-learning', 'technology-alphafold', 'technology-generative-ai'],
  culture: ['culture-streaming', 'culture-museums-online', 'culture-parasite', 'culture-notre-dame'],
  exploration: ['exploration-higgs-boson', 'exploration-reusable-rockets', 'exploration-webb-telescope', 'exploration-dart'],
  sports: ['sports-bolt-958', 'sports-london-paralympics', 'sports-messi-world-cup', 'sports-paris-parity'],
};

const isPlaceholder = (topic: TopicContent) => topic.items.some((item) => item.sourceNote === 'Placeholder');
const wordCount = (text: string) => text.trim().split(/\s+/).length;

describe.each(TOPIC_IDS)('content: %s', (id) => {
  const topic = TOPICS[id];
  const placeholder = isPlaceholder(topic);

  it('is filed under its own id with a name and motto', () => {
    expect(topic.id).toBe(id);
    expect(topic.name).not.toBe('');
    expect(topic.motto).not.toBe('');
    expect(topic.intro).not.toBe('');
    expect(topic.dilemma).not.toBe('');
  });

  it('has four items with prefixed ids, slots 0..3, ascending years and matching eras', () => {
    expect(topic.items).toHaveLength(4);
    let previousYear = 0;
    topic.items.forEach((item, index) => {
      expect(item.topic).toBe(id);
      expect(item.id.startsWith(`${id}-`)).toBe(true);
      expect(item.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)+$/);
      expect(item.slot).toBe(index);
      expect(item.year).toBeGreaterThanOrEqual(2006);
      expect(item.year).toBeLessThanOrEqual(2026);
      expect(item.year).toBeGreaterThanOrEqual(previousYear);
      previousYear = item.year;
      expect(item.era).toBe(item.year <= 2015 ? 'past' : 'present');
      expect(item.era).toBe(index < 2 ? 'past' : 'present');
    });
  });

  it('has ripples inside the brief', () => {
    for (const item of topic.items) {
      if (item.id === UNFORGIVABLE_ITEM) {
        // The team's one deliberate exception: erasing this exhibit hurts every room, badly.
        expect(Object.keys(item.ripple).sort()).toEqual([...TOPIC_IDS].sort());
        for (const points of Object.values(item.ripple)) expect(points).toBeLessThanOrEqual(-40);
        continue;
      }
      const own = item.ripple[id];
      expect(own, `${item.id} own ripple`).toBeDefined();
      expect(own).toBeGreaterThanOrEqual(-28);
      expect(own).toBeLessThanOrEqual(-10);

      const others = Object.entries(item.ripple).filter(([key]) => key !== id) as [TopicId, number][];
      expect(others.length, `${item.id} other topics`).toBeGreaterThanOrEqual(placeholder ? 1 : 2);
      expect(others.length).toBeLessThanOrEqual(4);
      expect(others.filter(([, points]) => points > 0).length).toBeLessThanOrEqual(1);
      for (const [key, points] of others) {
        expect(TOPIC_IDS).toContain(key);
        if (points > 0) {
          expect(points).toBeGreaterThanOrEqual(3);
          expect(points).toBeLessThanOrEqual(8);
        } else if (placeholder) {
          expect(points).toBeGreaterThanOrEqual(-14);
        } else {
          expect(points).toBeGreaterThanOrEqual(-14);
          expect(points).toBeLessThanOrEqual(-3);
        }
      }
    }
  });

  it('explains every ripple key with a sentence', () => {
    for (const item of topic.items) {
      expect(Object.keys(item.rippleNotes).sort()).toEqual(Object.keys(item.ripple).sort());
      for (const note of Object.values(item.rippleNotes)) expect(note?.trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps text within the length limits', () => {
    for (const item of topic.items) {
      expect(item.title.length).toBeLessThanOrEqual(40);
      expect(item.tagline.length).toBeLessThanOrEqual(90);
      expect(item.ifErased.length).toBeLessThanOrEqual(160);
      expect(item.art.alt.length).toBeGreaterThan(0);
      expect(item.sourceNote.length).toBeGreaterThan(0);
      if (!placeholder) {
        const words = wordCount(item.story);
        expect(words, `${item.id} story words`).toBeGreaterThanOrEqual(60);
        expect(words).toBeLessThanOrEqual(110);
        expect(item.facts.length).toBeGreaterThanOrEqual(2);
        expect(item.facts.length).toBeLessThanOrEqual(3);
      }
    }
  });

  it('has a baseline of 70..86 and three milestones with real dependencies', () => {
    expect(topic.future.baseline).toBeGreaterThanOrEqual(70);
    expect(topic.future.baseline).toBeLessThanOrEqual(86);
    expect(topic.future.milestones).toHaveLength(3);
    for (const milestone of topic.future.milestones) {
      expect(milestone.id.startsWith(`${id}-2046-`)).toBe(true);
      expect(milestone.title.length).toBeLessThanOrEqual(50);
      expect(milestone.dependsOn.length).toBeGreaterThanOrEqual(1);
      for (const dependency of milestone.dependsOn) expect(ITEM_IDS.has(dependency.itemId), dependency.itemId).toBe(true);
    }
    for (const lining of topic.future.silverLinings ?? []) expect(ITEM_IDS.has(lining.itemId)).toBe(true);
    for (const verdict of ['better', 'same', 'worse', 'collapsed'] as const) {
      expect(topic.future.verdicts[verdict].length).toBeGreaterThan(0);
    }
  });

  it('follows the brief on milestones once real content is in', () => {
    if (placeholder) return;
    const dependencies = topic.future.milestones.flatMap((milestone) => milestone.dependsOn);
    for (const milestone of topic.future.milestones) {
      expect(milestone.dependsOn.length).toBeGreaterThanOrEqual(2);
      expect(milestone.dependsOn.length).toBeLessThanOrEqual(3);
    }
    for (const item of topic.items) {
      expect(dependencies.some((dependency) => dependency.itemId === item.id), item.id).toBe(true);
    }
    expect(dependencies.filter((dependency) => !dependency.itemId.startsWith(`${id}-`)).length).toBeGreaterThanOrEqual(2);
  });

  it('carries the fixed ids of the brief once real content replaces the placeholder', () => {
    if (placeholder) return;
    expect(topic.items.map((item) => item.id)).toEqual(FIXED_IDS[id]);
  });
});

describe('content: whole museum', () => {
  it('has 28 unique item ids', () => {
    expect(ALL_ITEMS).toHaveLength(28);
    expect(ITEM_IDS.size).toBe(28);
  });

  it('has unique milestone ids', () => {
    const ids = TOPIC_IDS.flatMap((id) => TOPICS[id].future.milestones.map((milestone) => milestone.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps every topic index at 10 or more under the worst seven erasures, and reports the balance', () => {
    const lines: string[] = [];
    for (const topic of TOPIC_IDS) {
      // Each room erases exactly one item: the worst case picks, per room, the one that hurts `topic` most.
      let worst = TOPICS[topic].future.baseline;
      let best = worst;
      for (const from of TOPIC_IDS) {
        // The unforgivable exhibit is left out: it is meant to break the floor.
        const effects = TOPICS[from].items
          .filter((item) => item.id !== UNFORGIVABLE_ITEM)
          .map((item) => ripplePoints(item.ripple[topic] ?? 0));
        worst += Math.min(...effects);
        best += Math.max(...effects);
      }
      const low = Math.max(0, worst);
      const high = Math.min(100, best);
      lines.push(`${topic.padEnd(12)} min ${String(low).padStart(3)}  max ${String(high).padStart(3)}  (baseline ${TOPICS[topic].future.baseline})`);
      expect(worst, `${topic} worst case`).toBeGreaterThanOrEqual(10);
    }
    console.info(`Balance report (reachable 2046 index per topic)\n${lines.join('\n')}`);
  });
});
