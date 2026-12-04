import { TOPIC_IDS, type ExhibitItem, type FutureMilestone, type Slot, type TopicContent, type TopicId } from '../contracts';

/**
 * Stand-in content so the tour runs end to end before the curators' text lands.
 * Each `content/<topic>.ts` replaces its call to this with real content.
 */
export function placeholderTopic(id: TopicId, name: string, motto: string): TopicContent {
  const others = TOPIC_IDS.filter((topic) => topic !== id);

  const item = (slot: Slot): ExhibitItem => {
    const other = others[slot];
    const year = 2008 + slot * 5;
    return {
      id: `${id}-placeholder-${slot}`,
      topic: id,
      slot,
      era: slot < 2 ? 'past' : 'present',
      year,
      yearLabel: String(year),
      title: `${name} exhibit ${slot + 1}`,
      tagline: 'Placeholder exhibit: the curators are still writing this plaque.',
      story:
        'This plaque is a placeholder. The real exhibit text, its key figures and its sources replace it before the museum opens.',
      facts: [{ label: 'Status', value: 'Draft' }],
      sourceNote: 'Placeholder',
      ifErased: 'Placeholder consequence: something in 2046 would be missing.',
      art: { alt: `Placeholder piece for ${name} exhibit ${slot + 1}` },
      ripple: { [id]: -12 - slot * 3, [other]: -5 },
      rippleNotes: {
        [id]: `Placeholder: ${name} loses ground without exhibit ${slot + 1}.`,
        [other]: 'Placeholder: a neighbouring field feels it too.',
      },
    };
  };

  const items: TopicContent['items'] = [item(0), item(1), item(2), item(3)];

  const milestone = (index: number): FutureMilestone => ({
    id: `${id}-2046-placeholder-${index}`,
    title: `${name} milestone ${index + 1}`,
    witnessed: 'Placeholder: what the traveller saw in 2046.',
    dependsOn: [
      {
        itemId: items[index].id,
        effect: index === 0 ? 'lost' : index === 1 ? 'delayed' : 'diminished',
        yours: 'Placeholder: what this milestone looks like in your timeline.',
      },
    ],
  });

  return {
    id,
    name,
    motto,
    intro: `Placeholder introduction to the ${name} room.`,
    dilemma: 'One of these four never happened. Which one does history lose?',
    items,
    future: {
      headline: `${name} in 2046 (placeholder)`,
      summary: 'Placeholder summary of the witnessed 2046 for this topic.',
      baseline: 78,
      milestones: [milestone(0), milestone(1), milestone(2)],
      verdicts: {
        better: 'Placeholder: your 2046 does better here than the one the traveller saw.',
        same: 'Placeholder: your 2046 looks much like the one the traveller saw.',
        worse: 'Placeholder: your 2046 falls short of the one the traveller saw.',
        collapsed: 'Placeholder: this part of your 2046 is unrecognisable.',
      },
    },
  };
}
