/**
 * TEST-ONLY placeholder galleries. Not museum content and never imported by app code.
 * Every string encodes its gallery, strategy and tier so assertions can check the mapping.
 * Real content lives in `src/content/galleries/` (D5/D6).
 */
import { GALLERY_IDS, INVESTMENT_TIERS, STRATEGY_IDS } from '@/domain/constants';
import type {
  Exhibit,
  FutureScenario,
  Gallery,
  GalleryId,
  InvestmentTier,
  Station,
  StrategyId,
} from '@/domain/types';

function fakeExhibit(galleryId: GalleryId, period: Station, suffix: string): Exhibit {
  return {
    id: `test-${galleryId}-${suffix}`,
    galleryId,
    period,
    yearLabel: period === 'future' ? '2046' : '2026',
    title: `Test ${galleryId} ${suffix}`,
    summary: 'Test summary.',
    detail: 'Test detail.',
    whyItMatters: 'Test why it matters.',
    connections: 'Test connections.',
    sourceIds: [],
    assetIds: [],
  };
}

function fakeScenario(galleryId: GalleryId, strategyId: StrategyId): FutureScenario {
  const byInvestment = Object.fromEntries(
    INVESTMENT_TIERS.map((tier) => [tier, `Test ${galleryId} ${strategyId} ${tier} description.`]),
  ) as Record<InvestmentTier, string>;
  return {
    strategyId,
    exhibit: fakeExhibit(galleryId, 'future', `future-${strategyId}`),
    foundations: 'Test foundations.',
    enablingConditions: 'Test enabling conditions.',
    remainingChallenge: 'Test remaining challenge.',
    byInvestment,
    letterFragment: `Test ${galleryId} ${strategyId} letter fragment.`,
  };
}

export function fakeGallery(id: GalleryId): Gallery {
  const future = Object.fromEntries(
    STRATEGY_IDS.map((strategyId) => [strategyId, fakeScenario(id, strategyId)]),
  ) as Record<StrategyId, FutureScenario>;
  return {
    id,
    title: `Test ${id}`,
    description: 'Test gallery.',
    theme: { accent: '#000', wall: '#111', floor: '#222', text: '#fff', lighting: 'soft' },
    past: fakeExhibit(id, 'past', 'past'),
    present: fakeExhibit(id, 'present', 'present'),
    future,
    dilemma: {
      prompt: 'Test dilemma?',
      options: [
        { id: 'a', label: 'A', description: 'A.', benefit: 'A+', tradeoff: 'A-' },
        { id: 'b', label: 'B', description: 'B.', benefit: 'B+', tradeoff: 'B-' },
        { id: 'c', label: 'C', description: 'C.', benefit: 'C+', tradeoff: 'C-' },
      ],
    },
    curatorIntro: 'Test intro.',
  };
}

export function fakeGalleries(): Record<GalleryId, Gallery> {
  return Object.fromEntries(GALLERY_IDS.map((id) => [id, fakeGallery(id)])) as Record<
    GalleryId,
    Gallery
  >;
}
