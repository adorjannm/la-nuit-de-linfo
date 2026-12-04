/**
 * DEMO CONTENT — stand-in timelines until the items teammate publishes the real 4 items per
 * gallery (docs/decision-chamber.md). Every item is labelled [Demo]; 2046 texts are
 * placeholders, not research. Beyond Earth uses milestone titles from the Exploration
 * brainstorm so the chamber can be demoed with recognisable items; their texts are still demo.
 * Delete this file once `PUBLISHED_TIMELINES` lists all six galleries.
 */
import { GALLERY_IDS } from '@/domain/constants';
import type { GalleryId, GalleryTimeline, TimelineItem } from '@/domain/types';

type Seed = Pick<TimelineItem, 'yearLabel' | 'title' | 'summary' | 'benefit' | 'cost' | 'withoutIt2046'> & {
  slug: string;
};

const DEMO = '[Demo]';

function item(galleryId: GalleryId, index: number, seed: Seed): TimelineItem {
  return {
    id: `${galleryId}-${seed.slug}`,
    galleryId,
    period: index < 3 ? 'past' : 'present',
    yearLabel: seed.yearLabel,
    title: seed.title,
    summary: `${DEMO} ${seed.summary}`,
    benefit: `${DEMO} ${seed.benefit}`,
    cost: `${DEMO} ${seed.cost}`,
    withoutIt2046: `${DEMO} ${seed.withoutIt2046}`,
    sourceIds: [],
    assetIds: [],
  };
}

function timeline(galleryId: GalleryId, seeds: [Seed, Seed, Seed, Seed], original: string): GalleryTimeline {
  const [a, b, c, d] = seeds;
  return {
    galleryId,
    items: [item(galleryId, 0, a), item(galleryId, 1, b), item(galleryId, 2, c), item(galleryId, 3, d)],
    original2046: `${DEMO} ${original}`,
  };
}

/** Generic placeholder items for galleries without brainstormed content yet. */
function placeholder(galleryId: GalleryId, label: string): GalleryTimeline {
  const seeds = [1, 2, 3, 4].map(
    (n): Seed => ({
      slug: `demo-item-${n}`,
      yearLabel: n < 4 ? `${2006 + (n - 1) * 7}` : '2026',
      title: `${label} demo item ${n}`,
      summary: 'Placeholder until the real item is published.',
      benefit: 'Placeholder benefit.',
      cost: 'Placeholder cost.',
      withoutIt2046: `Placeholder 2046 for ${label} without demo item ${n}.`,
    }),
  ) as [Seed, Seed, Seed, Seed];
  return timeline(galleryId, seeds, `Placeholder original 2046 for ${label}.`);
}

const beyondEarth = timeline(
  'beyond-earth',
  [
    {
      slug: 'curiosity-rover',
      yearLabel: '2012',
      title: 'Curiosity rover on Mars',
      summary: 'A car-sized robot laboratory lands on Mars and keeps working for years.',
      benefit: 'Robots can do science on other planets for us.',
      cost: 'Flagship missions are expensive and fly rarely.',
      withoutIt2046: 'Mars is known mostly from orbit; landers are smaller and fewer.',
    },
    {
      slug: 'falcon-9-landing',
      yearLabel: '2015',
      title: 'Falcon 9 booster landing',
      summary: 'An orbital rocket booster returns and lands upright for reuse.',
      benefit: 'Reusable rockets make reaching orbit far cheaper.',
      cost: 'More launches crowd low orbit and concentrate access in few companies.',
      withoutIt2046: 'Launches stay costly and rare; orbit is quieter but space is out of reach for most.',
    },
    {
      slug: 'black-hole-image',
      yearLabel: '2019',
      title: 'First image of a black hole',
      summary: 'Radio telescopes around the world combine to image a black hole.',
      benefit: 'Global cooperation reveals what no single country could see.',
      cost: 'Pure research with no immediate practical return.',
      withoutIt2046: 'Black holes remain theory and simulation; fewer joint observatories are built.',
    },
    {
      slug: 'artemis-ii',
      yearLabel: '2026',
      title: 'Artemis II crewed lunar flyby',
      summary: 'Astronauts fly around the Moon for the first time in 54 years.',
      benefit: 'Humans return to deep space and inspire a new generation.',
      cost: 'Crewed missions cost far more than robotic ones.',
      withoutIt2046: 'No humans have left low Earth orbit; lunar science is done by robots alone.',
    },
  ],
  'Humans work at a small research outpost on the Moon while robots explore further out.',
);

const LABELS: Record<GalleryId, string> = {
  planet: 'Planet',
  'human-body': 'Human Body',
  'human-mind': 'Human Mind',
  'beyond-earth': 'Beyond Earth',
  'living-together': 'Living Together',
  essentials: 'Essentials',
};

export const DEMO_TIMELINES: Record<GalleryId, GalleryTimeline> = Object.fromEntries(
  GALLERY_IDS.map((id) => [id, id === 'beyond-earth' ? beyondEarth : placeholder(id, LABELS[id])]),
) as Record<GalleryId, GalleryTimeline>;
