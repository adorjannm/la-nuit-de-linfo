/**
 * Shared contracts for the 3D tour (branch `last_minute_emergency`). Owned by the tech lead.
 * Every workstream builds against these types. Do not change them in a feature branch:
 * report the need in your handoff instead and adapt locally.
 */
import type { ComponentType } from 'react';

/* ───────────────────────────── Rooms and topics ───────────────────────────── */

/** The seven themed rooms, in visiting order. */
export const TOPIC_IDS = [
  'planet',
  'society',
  'health',
  'technology',
  'culture',
  'exploration',
  'sports',
] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

/** Every room of the museum, in visiting order (a straight enfilade along −Z). */
export const ROOM_IDS = ['entrance', ...TOPIC_IDS, 'hall', 'shop'] as const;
export type RoomId = (typeof ROOM_IDS)[number];

/** past = 2006–2015 (near half of a room), present = 2016–2026 (far half). */
export type Era = 'past' | 'present';
/** Bay index inside a themed room, in chronological walking order. */
export type Slot = 0 | 1 | 2 | 3;

/* ───────────────────────────────── Content ────────────────────────────────── */

export interface ExhibitFact {
  /** e.g. "Global solar capacity, 2025" */
  label: string;
  /** e.g. "2.2 TW" — always with its unit */
  value: string;
}

/**
 * One of the four real achievements (2006–2026) on show in a themed room.
 * The same four are the items the visitor can erase at the room's gate.
 */
export interface ExhibitItem {
  /** `${topic}-${slug}`: globally unique, stable, kebab-case. */
  id: string;
  topic: TopicId;
  /** 0,1 = past bays · 2,3 = present bays. Slots are ordered by `year`. */
  slot: Slot;
  era: Era;
  /** 2006..2026: the year the plinth carries. */
  year: number;
  /** What the plinth shows, e.g. "2012" or "2015–2020". */
  yearLabel: string;
  /** ≤ 40 characters. */
  title: string;
  /** ≤ 90 characters, one line under the title. */
  tagline: string;
  /** 60–110 words: what happened and why it matters. Real, verifiable facts only. */
  story: string;
  /** 2–3 key figures. */
  facts: ExhibitFact[];
  /** Short provenance, e.g. "IEA, World Energy Outlook 2025". */
  sourceNote: string;
  /** ≤ 160 characters: what the visitor is told while weighing the erasure. No exact numbers. */
  ifErased: string;
  /** Text alternative of the 3D piece. */
  art: { alt: string };
  /**
   * Points added to each topic's 2046 index when this item is ERASED.
   * Must include the item's own topic (−8..−30). At least one other topic.
   * Other topics: −15..+10. Positive values are silver linings (rare, deliberate).
   */
  ripple: Partial<Record<TopicId, number>>;
  /** One sentence per topic listed in `ripple`, shown in the Hall as the cause. */
  rippleNotes: Partial<Record<TopicId, string>>;
}

export type MilestoneEffect = 'delayed' | 'diminished' | 'lost';
export type MilestoneStatus = 'intact' | MilestoneEffect;

export interface MilestoneDependency {
  /** Any item of any topic. */
  itemId: string;
  effect: MilestoneEffect;
  /** 1–2 sentences: what this milestone looks like in a timeline without that item. */
  yours: string;
}

/** One thing the witnessed 2046 has. Fictional, and labelled as such in the UI. */
export interface FutureMilestone {
  /** `${topic}-2046-${slug}` */
  id: string;
  /** ≤ 50 characters. */
  title: string;
  /** 1–2 sentences: the 2046 the traveller saw. Fixed. */
  witnessed: string;
  /** If one of these items is erased, the milestone changes. The most severe effect wins. */
  dependsOn: MilestoneDependency[];
}

/** Something that exists only in a timeline where `itemId` was erased. */
export interface SilverLining {
  itemId: string;
  title: string;
  yours: string;
}

export type Verdict = 'better' | 'same' | 'worse' | 'collapsed';

export interface TopicFutureContent {
  /** The witnessed 2046 in one line. */
  headline: string;
  /** 2–3 sentences. */
  summary: string;
  /** Index of the witnessed 2046 for this topic, 60..90. */
  baseline: number;
  milestones: [FutureMilestone, FutureMilestone, FutureMilestone];
  silverLinings?: SilverLining[];
  /** One sentence per verdict about the visitor's own 2046 for this topic. */
  verdicts: Record<Verdict, string>;
}

export interface TopicContent {
  id: TopicId;
  /** "Planet" */
  name: string;
  /** "Where we live" */
  motto: string;
  /** 1–2 sentences shown on entering the room. */
  intro: string;
  /** The question asked at the gate. */
  dilemma: string;
  items: [ExhibitItem, ExhibitItem, ExhibitItem, ExhibitItem];
  future: TopicFutureContent;
}

/* ───────────────────────────── Decision engine ────────────────────────────── */

/** The visitor's choices: at most one erased item id per topic. */
export type Deletions = Partial<Record<TopicId, string>>;

export interface RippleContribution {
  itemId: string;
  itemTitle: string;
  fromTopic: TopicId;
  points: number;
  note: string;
}

export interface MilestoneOutcome {
  id: string;
  title: string;
  status: MilestoneStatus;
  witnessed: string;
  /** Equals `witnessed` when intact. */
  yours: string;
  causeItemId?: string;
}

export interface TopicFuture {
  topic: TopicId;
  witnessedIndex: number;
  /** Clamped to 0..100. */
  yourIndex: number;
  delta: number;
  contributions: RippleContribution[];
  milestones: MilestoneOutcome[];
  silverLinings: SilverLining[];
  verdict: Verdict;
  verdictText: string;
}

export interface TimelineArchetype {
  id: string;
  title: string;
  description: string;
}

export interface FutureReport {
  /** True once all seven rooms have a decision. */
  complete: boolean;
  decided: number;
  topics: Record<TopicId, TopicFuture>;
  /** Mean index over the seven topics, rounded. */
  witnessedScore: number;
  yourScore: number;
  /** 0..100: how far the visitor's 2046 drifted from the witnessed one. */
  divergence: number;
  archetype: TimelineArchetype;
}

/* ─────────────────────────────── World layout ─────────────────────────────── */

export interface TourLocation {
  room: RoomId;
  /** A waypoint id of that room's layout. */
  waypoint: string;
}

export type WaypointKind = 'stand' | 'exhibit' | 'console' | 'kiosk' | 'door';

/**
 * A place the visitor can stand. Coordinates are room-local metres:
 * x across (−left, +right when walking in), z from 0 at the entry door to −depth at the exit door.
 */
export interface WaypointDef {
  id: string;
  kind: WaypointKind;
  /** Accessible name for HUD lists; the HUD may refine it with content. */
  label: string;
  /** Where the visitor stands: [x, z]. */
  position: readonly [number, number];
  /** What the camera faces on arrival: [x, y, z]. */
  lookAt: readonly [number, number, number];
  /** Centre of the clickable thing; defaults to `lookAt`. */
  target?: readonly [number, number, number];
  /** kind 'exhibit': which bay. */
  slot?: Slot;
  /** kind 'door': where it leads. */
  doorTo?: 'next' | 'previous';
  /** Not drawn as a marker and not listed in the HUD (arrival spots). */
  hidden?: boolean;
}

export interface RoomLayout {
  id: RoomId;
  size: { width: number; depth: number; height: number };
  waypoints: readonly WaypointDef[];
  /** Where the visitor lands coming from the previous room. */
  arriveFromPrevious: string;
  /** Where the visitor lands coming back from the next room. */
  arriveFromNext: string;
}

/* ──────────────────────────── Scene component props ───────────────────────── */

/** 'lite' = software renderer or weak GPU: no shadows, no post-processing, fewer lights. */
export type SceneQuality = 'full' | 'lite';

/** Props of every room component. A room draws itself in room-local coordinates. */
export interface RoomProps {
  roomId: RoomId;
  /** True while the visitor is inside this room; inactive rooms must not animate. */
  active: boolean;
  quality: SceneQuality;
  reducedMotion: boolean;
}

/**
 * Props of one exhibit's 3D piece.
 * Local space: origin = centre of the plinth top, +Y up, the visitor looks at it from +Z.
 * Stay inside a 1.8 × 2.2 × 1.8 m box (w × h × d).
 */
export interface ExhibitArtProps {
  item: ExhibitItem;
  /** The room's accent colour (hex). */
  accent: string;
  /** The visitor erased this item: draw what is left (ghost outline, glitch residue, empty mounts). */
  erased: boolean;
  /** The visitor is standing at this exhibit. */
  active: boolean;
  quality: SceneQuality;
  reducedMotion: boolean;
}

/**
 * One real light of the engine's rig, in room-local coordinates. Rooms never mount lights:
 * they describe them in `rooms/lights.ts` and the engine re-aims a constant set of LIGHT_SLOTS
 * lights when the visitor changes room, so no shader recompiles at a doorway.
 */
export interface LightSpec {
  kind: 'spot' | 'point';
  position: readonly [number, number, number];
  /** kind 'spot': what it is aimed at. */
  target?: readonly [number, number, number];
  color: string;
  intensity: number;
  /** kind 'spot': cone half-angle in radians. */
  angle?: number;
  penumbra?: number;
  distance?: number;
  /** Honoured for at most the first two specs of a room, and only on 'full' quality. */
  castShadow?: boolean;
}

/** The engine keeps exactly these real lights alive. A room describes at most this many of each kind. */
export const LIGHT_SLOTS = { spot: 4, point: 2 } as const;

/** What one themed room's art file (`rooms/exhibits/<topic>.tsx`) exports. */
export interface TopicArt {
  /** The four pieces, by slot. */
  pieces: readonly [
    ComponentType<ExhibitArtProps>,
    ComponentType<ExhibitArtProps>,
    ComponentType<ExhibitArtProps>,
    ComponentType<ExhibitArtProps>,
  ];
  /** Set dressing beyond the shell, drawn inside the room's group in room-local coordinates. */
  Decor?: ComponentType<RoomProps>;
}

/* ─────────────────────────────────── State ────────────────────────────────── */

export type Overlay =
  /** Museum brief + tutorial (entrance hologram). */
  | 'intro'
  /** The erase-one-of-four decision of the current topic room. */
  | 'decision'
  /** Hall of Tomorrow comparison of one topic (see `compareTopic`), or the whole picture. */
  | 'compare'
  /** Data Detective: how the 2046 index is calculated. */
  | 'audit'
  /** Ctrl+Alt+Lab: the connected device's live panel. */
  | 'device'
  /** Gift-shop guestbook. */
  | 'review'
  /** Leaving the museum: thanks, review prompt, restart. */
  | 'farewell'
  | 'settings'
  | 'map'
  | null;

export interface TourSettings {
  /** 'auto' follows the WebGL probe. */
  quality: 'auto' | 'high' | 'low';
  sound: boolean;
  /** 'system' follows prefers-reduced-motion. */
  motion: 'system' | 'reduced' | 'full';
  /** Floor markers and coach marks. */
  hints: boolean;
}

export interface TourReview {
  /** 1..5 */
  rating: number;
  /** ≤ 600 characters. */
  comment: string;
  /** ISO timestamp. */
  at: string;
}

export type SceneStatus = 'loading' | 'ready' | 'unavailable';
