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
  TOUR_MODES,
} from './constants';

export type GalleryId = (typeof GALLERY_IDS)[number];
export type Station = (typeof STATIONS)[number];
export type StrategyId = (typeof STRATEGY_IDS)[number];
export type InvestmentTier = (typeof INVESTMENT_TIERS)[number];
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
  galleryId: GalleryId;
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

export interface FutureScenario {
  strategyId: StrategyId;
  exhibit: Exhibit; // period === 'future'
  foundations: string;
  enablingConditions: string;
  remainingChallenge: string;
  byInvestment: Record<InvestmentTier, string>;
  letterFragment: string;
}

export interface DilemmaOption {
  id: StrategyId;
  label: string;
  description: string;
  benefit: string;
  tradeoff: string;
}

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
  id: GalleryId;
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
  strategy: StrategyId | null;
  investment: number;
}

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
}

export type CuratorEvent =
  | { type: 'welcome' | 'all-complete' | 'future-enter' }
  | { type: 'gallery-enter' | 'gallery-complete' | 'insufficient-credits'; galleryId: GalleryId }
  | { type: 'exhibit-open'; galleryId: GalleryId; station: Station }
  | { type: 'anomaly-found'; anomalyId: string }
  | { type: 'inactivity'; galleryId?: GalleryId }
  | { type: 'tour-hint'; hint: TourHint };

/**
 * How much a tour hint matters: `key` prevents a mistake (shown from Discreet up), `tip` explains
 * (Guided up), `chatter` is commentary on every move (Clippy mode only).
 */
export type TourHintLevel = 'key' | 'tip' | 'chatter';

/** A curator message from the 3D tour. `actionId` names a command registered with AURA's events. */
export interface TourHint {
  id: string;
  level: TourHintLevel;
  title: string;
  text: string;
  action?: { label: string; actionId: string };
}

export interface SensorReading {
  timestamp: number; // epoch milliseconds
  temperatureC: number;
  pm25UgM3: number;
  humidityPercent: number;
}

export interface Outcome {
  galleryId: GalleryId;
  scenario: FutureScenario;
  investment: number;
  tier: InvestmentTier;
  description: string;
}
