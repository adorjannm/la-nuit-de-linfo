/**
 * Single source of shared types (TECHNICAL_SPEC.md §4). Do not fork or redeclare these.
 * Contract changes require coordination with D1. All strings are plain text, never HTML.
 * Stable ID lists live in `./constants`; the unions below are derived from them.
 */
import type {
  ASSISTANCE_MODES,
  GALLERY_IDS,
  INVESTMENT_TIERS,
  NAVIGATION_MODES,
  STATIONS,
  STRATEGY_IDS,
  TIMELINE_PERIODS,
  TOUR_MODES,
} from './constants';

export type GalleryId = (typeof GALLERY_IDS)[number];
/**
 * @deprecated Owner of legacy 2D gallery content (`Gallery`, `Exhibit`): the six galleries plus
 * the retired Essentials gallery, still listed on the sources page. Nothing in the visit reads it.
 */
export type LegacyGalleryId = GalleryId | 'essentials';
export type Station = (typeof STATIONS)[number];
/** @deprecated Strategies left the visitor flow (docs/decision-chamber.md). */
export type StrategyId = (typeof STRATEGY_IDS)[number];
/** @deprecated Credits left the visitor flow (docs/decision-chamber.md). */
export type InvestmentTier = (typeof INVESTMENT_TIERS)[number];
export type TimelinePeriod = (typeof TIMELINE_PERIODS)[number];
export type AssistanceMode = (typeof ASSISTANCE_MODES)[number];
export type NavigationMode = (typeof NAVIGATION_MODES)[number];
export type TourMode = (typeof TOUR_MODES)[number];
export type Vec3 = readonly [number, number, number];

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  published?: string;
  accessed: string; // ISO date
}

export interface AssetCredit {
  id: string;
  path: string; // local public URL, starts /assets/
  kind: 'image' | 'model' | 'texture' | 'font' | 'audio';
  title: string;
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl?: string;
  modifications?: string;
  alt: string; // empty only for decorative media
}

export interface Exhibit {
  id: string;
  galleryId: LegacyGalleryId;
  period: Station;
  yearLabel: string;
  title: string;
  summary: string;
  detail: string;
  whyItMatters: string;
  connections: string;
  sourceIds: string[];
  assetIds: string[];
}

/** @deprecated Per-strategy futures are replaced by `GalleryTimeline` (docs/decision-chamber.md). */
export interface FutureScenario {
  strategyId: StrategyId;
  exhibit: Exhibit; // period === 'future'
  foundations: string;
  enablingConditions: string;
  remainingChallenge: string;
  byInvestment: Record<InvestmentTier, string>;
  letterFragment: string;
}

/** @deprecated Dilemmas left the visitor flow (docs/decision-chamber.md). */
export interface DilemmaOption {
  id: StrategyId;
  label: string;
  description: string;
  benefit: string;
  tradeoff: string;
}

/** @deprecated Dilemmas left the visitor flow (docs/decision-chamber.md). */
export interface Dilemma {
  prompt: string;
  options: readonly [DilemmaOption, DilemmaOption, DilemmaOption];
}

export interface GalleryTheme {
  accent: string;
  wall: string;
  floor: string;
  text: string;
  lighting: 'daylight' | 'soft' | 'dramatic' | 'warm';
  textureAssetId?: string;
}

export interface Gallery {
  id: LegacyGalleryId;
  title: string;
  description: string;
  theme: GalleryTheme;
  past: Exhibit;
  present: Exhibit;
  future: Record<StrategyId, FutureScenario>;
  dilemma: Dilemma;
  curatorIntro: string;
}

export interface GalleryProgress {
  visited: Station[];
  /** @deprecated No longer read by the Decision Chamber or the Hall. */
  strategy: StrategyId | null;
  /** @deprecated No longer read by the Decision Chamber or the Hall. */
  investment: number;
}

/**
 * One erasable moment of a gallery's timeline (docs/decision-chamber.md). Every item has a
 * real benefit and a real cost; erasing it removes both from the visitor's 2046.
 */
export interface TimelineItem {
  id: string; // stable kebab-case, unique across the museum
  galleryId: GalleryId;
  period: TimelinePeriod;
  yearLabel: string;
  title: string;
  summary: string;
  benefit: string;
  cost: string;
  /** Speculative: what this gallery's 2046 looks like if this item never happened. */
  withoutIt2046: string;
  sourceIds: string[];
  assetIds: string[];
}

/** A gallery's 4 items in timeline order (3 past, then 1 present) and AURA's original 2046. */
export interface GalleryTimeline {
  galleryId: GalleryId;
  items: readonly [TimelineItem, TimelineItem, TimelineItem, TimelineItem];
  /** Speculative: this gallery's 2046 when nothing is erased (AURA's original timeline). */
  original2046: string;
}

/** The visitor's erased item ID per gallery. Missing galleries have no erasure yet. */
export type ErasureSelection = Partial<Record<GalleryId, string>>;

export interface EvidenceDecision {
  id: string;
  datasetVersion: '1';
  originalPercent: number;
  correctedPercent: number;
  decision: 'accepted' | 'rejected';
  reason: string;
  recordedAt: string;
}

export interface VisitorState {
  schemaVersion: 1;
  started: boolean;
  tour: TourMode;
  galleries: Record<GalleryId, GalleryProgress>;
  preferences: {
    assistance: AssistanceMode;
    navigation: NavigationMode;
  };
  foundAnomalies: string[];
  evidenceDecisions: EvidenceDecision[];
  /** Decision Chamber input: one erased item ID per gallery. */
  erasures: ErasureSelection;
  /** True only after the visitor confirmed six erasures; any change resets it. */
  erasuresConfirmed: boolean;
}

export type CuratorEvent =
  | { type: 'welcome' | 'all-complete' | 'future-enter' }
  | { type: 'gallery-enter' | 'gallery-complete' | 'insufficient-credits'; galleryId: GalleryId }
  | { type: 'exhibit-open'; galleryId: GalleryId; station: Station }
  | { type: 'anomaly-found'; anomalyId: string }
  | { type: 'inactivity'; galleryId?: GalleryId };

export interface SensorReading {
  timestamp: number; // epoch milliseconds
  temperatureC: number;
  pm25UgM3: number;
  humidityPercent: number;
}

/** @deprecated Replaced by `GalleryFuture` from `@/domain/timeline`. */
export interface Outcome {
  galleryId: LegacyGalleryId;
  scenario: FutureScenario;
  investment: number;
  tier: InvestmentTier;
  description: string;
}
