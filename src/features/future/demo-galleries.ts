/**
 * DEMO CONTENT — work-in-progress stand-in until D5/D6 publish `src/content/galleries/`.
 * Every visible string says it is a placeholder; no facts, figures or sources are claimed.
 * Remove this file (and `USES_DEMO_CONTENT`) once the real registry is wired in.
 */
import { GALLERY_IDS, INVESTMENT_TIERS, STRATEGY_IDS } from '@/domain/constants';
import type {
  DilemmaOption,
  Exhibit,
  FutureScenario,
  Gallery,
  GalleryId,
  GalleryTheme,
  InvestmentTier,
  Station,
  StrategyId,
} from '@/domain/types';

interface DemoSeed {
  title: string;
  accent: string;
  paths: Record<StrategyId, string>;
}

/** Names and paths from PRODUCT_SPEC.md §3; accents follow each gallery's atmosphere. */
const SEEDS: Record<GalleryId, DemoSeed> = {
  planet: {
    title: 'The Planet',
    accent: '#35483d',
    paths: { a: 'Renewable transition', b: 'Nuclear renaissance', c: 'Energy-efficient civilization' },
  },
  'human-body': {
    title: 'The Human Body',
    accent: '#2b7f7a',
    paths: { a: 'Preventive healthcare', b: 'Advanced therapies', c: 'Universal healthcare access' },
  },
  'human-mind': {
    title: 'The Human Mind',
    accent: '#34489a',
    paths: { a: 'AI-assisted innovation', b: 'Safe and trustworthy AI', c: 'Accessible intelligence' },
  },
  'beyond-earth': {
    title: 'Beyond Earth',
    accent: '#27304a',
    paths: { a: 'Earth observation', b: 'Lunar research facilities', c: 'Deep-space exploration' },
  },
  'living-together': {
    title: 'Living Together',
    accent: '#a5583a',
    paths: { a: 'Lifelong education', b: 'Inclusive communities', c: 'Resilient cities' },
  },
  essentials: {
    title: 'The Essentials',
    accent: '#68733a',
    paths: { a: 'Precision farming', b: 'Alternative proteins', c: 'Regenerative agriculture' },
  },
};

const TIER_PHRASE: Record<InvestmentTier, string> = {
  none: 'with no credits invested',
  limited: 'with limited investment',
  moderate: 'with moderate investment',
  high: 'with high investment',
};

function demoExhibit(galleryId: GalleryId, period: Station, title: string, suffix: string): Exhibit {
  return {
    id: `demo-${galleryId}-${suffix}`,
    galleryId,
    period,
    yearLabel: period === 'future' ? '2046' : period === 'present' ? '2026' : '2006–2025',
    title,
    summary: `[Demo] Placeholder summary for "${title}".`,
    detail: '[Demo] Placeholder detail. Real exhibit text is pending.',
    whyItMatters: '[Demo] Placeholder.',
    connections: '[Demo] Placeholder.',
    sourceIds: [],
    assetIds: [],
  };
}

function demoScenario(galleryId: GalleryId, strategyId: StrategyId): FutureScenario {
  const path = SEEDS[galleryId].paths[strategyId];
  const byInvestment = Object.fromEntries(
    INVESTMENT_TIERS.map((tier) => [
      tier,
      `[Demo] Placeholder description of a 2046 shaped by "${path}" ${TIER_PHRASE[tier]}.`,
    ]),
  ) as Record<InvestmentTier, string>;
  return {
    strategyId,
    exhibit: demoExhibit(galleryId, 'future', `${path} in 2046`, `future-${strategyId}`),
    foundations: '[Demo] Placeholder scientific foundations.',
    enablingConditions: '[Demo] Placeholder enabling conditions.',
    remainingChallenge: `[Demo] Placeholder remaining challenge for "${path}".`,
    byInvestment,
    letterFragment: `[Demo] In ${SEEDS[galleryId].title.replace(/^The /, 'the ')}, you chose "${path}".`,
  };
}

function demoOption(galleryId: GalleryId, id: StrategyId): DilemmaOption {
  const label = SEEDS[galleryId].paths[id];
  return {
    id,
    label,
    description: `[Demo] Placeholder description of "${label}".`,
    benefit: '[Demo] Placeholder benefit.',
    tradeoff: `[Demo] Placeholder trade-off of "${label}".`,
  };
}

function demoGallery(id: GalleryId): Gallery {
  const seed = SEEDS[id];
  const theme: GalleryTheme = {
    accent: seed.accent,
    wall: '#f5f2ea',
    floor: '#d8cbb7',
    text: '#191c1b',
    lighting: 'soft',
  };
  return {
    id,
    title: seed.title,
    description: '[Demo] Placeholder gallery description.',
    theme,
    past: demoExhibit(id, 'past', 'Past exhibit', 'past'),
    present: demoExhibit(id, 'present', 'Present exhibit', 'present'),
    future: Object.fromEntries(
      STRATEGY_IDS.map((strategyId) => [strategyId, demoScenario(id, strategyId)]),
    ) as Record<StrategyId, FutureScenario>,
    dilemma: {
      prompt: '[Demo] Placeholder dilemma.',
      options: [demoOption(id, 'a'), demoOption(id, 'b'), demoOption(id, 'c')],
    },
    curatorIntro: '[Demo] Placeholder curator introduction.',
  };
}

export const DEMO_GALLERIES = Object.fromEntries(
  GALLERY_IDS.map((id) => [id, demoGallery(id)]),
) as Record<GalleryId, Gallery>;
