/*
 * Pure data and logic behind the Technology installations (T1, T3). No React, no DOM, so the
 * sequences and counts are unit-tested on their own. Nothing here is a prediction or a score of
 * the exhibits: T1 explains a process with sourced figures, T3 runs on simulated data only.
 */

// ── T1: Follow one AI request ──────────────────────────────────────────────────────────────

export interface RequestStep {
  id: 'send' | 'route' | 'compute' | 'cool' | 'answer';
  title: string;
  text: string;
}

/** One text request, from the visitor's device into the Computing Core and back. */
export const REQUEST_STEPS: readonly RequestStep[] = [
  {
    id: 'send',
    title: 'Send',
    text: 'You type a question on a phone or laptop. It travels as data packets over mobile and fibre networks to a data centre that may be hundreds of kilometres away.',
  },
  {
    id: 'route',
    title: 'Route',
    text: 'Inside the building, a load balancer passes the request to a server rack with free capacity, alongside requests from many other people.',
  },
  {
    id: 'compute',
    title: 'Compute',
    text: 'Specialised processors (GPUs or TPUs) run the language model. The answer is produced one word-piece at a time, and each piece needs another pass through the model.',
  },
  {
    id: 'cool',
    title: 'Cool',
    text: 'Almost all the electricity the processors use ends up as heat. Fans, chilled water or liquid loops carry it away; some systems evaporate water to do so, and the power station feeding the building may use water too.',
  },
  {
    id: 'answer',
    title: 'Answer',
    text: 'The finished answer travels back over the network to your screen, usually within seconds.',
  },
];

/** What happens at step `index`, as one sentence for a live region. */
export function describeStep(index: number): string {
  const step = REQUEST_STEPS[clampStep(index)];
  return `Step ${clampStep(index) + 1} of ${REQUEST_STEPS.length}, ${step.title}: ${step.text}`;
}

export function clampStep(index: number): number {
  return Math.min(Math.max(Math.trunc(index), 0), REQUEST_STEPS.length - 1);
}

/** Why the footprint of the same request differs from place to place. Directions only, no numbers. */
export const FOOTPRINT_FACTORS: readonly { factor: string; text: string }[] = [
  {
    factor: 'Energy source',
    text: 'The same kilowatt-hour emits far less carbon from wind, solar, hydro or nuclear power than from coal or gas.',
  },
  {
    factor: 'Cooling design',
    text: 'Evaporative cooling saves electricity but consumes water on site; closed liquid loops and dry coolers use little water but can need more electricity.',
  },
  {
    factor: 'Hardware and software',
    text: 'Newer processors and more efficient models do more work per watt, so the same answer can cost less energy each year.',
  },
];

// ── T3: Match threshold (simulated) ────────────────────────────────────────────────────────

export type SyntheticGroup = 'A' | 'B';

/**
 * One comparison between two images of fictional people. `genuine` means both images show the
 * same fictional person. Scores are invented for teaching: Group B's impostor scores sit higher,
 * as NIST found for some groups in many real algorithms, so one threshold treats groups unequally.
 */
export interface SyntheticPair {
  id: string;
  group: SyntheticGroup;
  genuine: boolean;
  /** Simulated similarity, 0–1. */
  score: number;
  /** Seeds for the two drawn faces (see SyntheticFace). */
  faces: readonly [number, number];
}

export const SYNTHETIC_PAIRS: readonly SyntheticPair[] = [
  { id: 'a1', group: 'A', genuine: true, score: 0.93, faces: [1, 1] },
  { id: 'a2', group: 'A', genuine: true, score: 0.88, faces: [2, 2] },
  { id: 'a3', group: 'A', genuine: true, score: 0.81, faces: [3, 3] },
  { id: 'a4', group: 'A', genuine: true, score: 0.74, faces: [4, 4] },
  { id: 'a5', group: 'A', genuine: false, score: 0.61, faces: [5, 6] },
  { id: 'a6', group: 'A', genuine: false, score: 0.55, faces: [7, 8] },
  { id: 'a7', group: 'A', genuine: false, score: 0.42, faces: [9, 10] },
  { id: 'a8', group: 'A', genuine: false, score: 0.35, faces: [11, 12] },
  { id: 'b1', group: 'B', genuine: true, score: 0.91, faces: [13, 13] },
  { id: 'b2', group: 'B', genuine: true, score: 0.84, faces: [14, 14] },
  { id: 'b3', group: 'B', genuine: true, score: 0.77, faces: [15, 15] },
  { id: 'b4', group: 'B', genuine: true, score: 0.7, faces: [16, 16] },
  { id: 'b5', group: 'B', genuine: false, score: 0.72, faces: [17, 18] },
  { id: 'b6', group: 'B', genuine: false, score: 0.66, faces: [19, 20] },
  { id: 'b7', group: 'B', genuine: false, score: 0.58, faces: [21, 22] },
  { id: 'b8', group: 'B', genuine: false, score: 0.49, faces: [23, 24] },
];

export const THRESHOLD_MIN = 0.5;
export const THRESHOLD_MAX = 0.95;
export const THRESHOLD_STEP = 0.05;
export const THRESHOLD_DEFAULT = 0.7;

export type Verdict = 'correct-match' | 'correct-reject' | 'false-match' | 'missed-match';

/** A pair is accepted as "the same person" when its score reaches the threshold. */
export function verdict(pair: SyntheticPair, threshold: number): Verdict {
  const accepted = pair.score >= threshold - 1e-9;
  if (pair.genuine) return accepted ? 'correct-match' : 'missed-match';
  return accepted ? 'false-match' : 'correct-reject';
}

export interface GroupErrors {
  group: SyntheticGroup;
  pairs: number;
  /** Different people wrongly accepted as the same person (false positives). */
  falseMatches: number;
  /** The same person wrongly rejected (false negatives). */
  missedMatches: number;
}

export function groupErrors(threshold: number, pairs: readonly SyntheticPair[] = SYNTHETIC_PAIRS): GroupErrors[] {
  const groups: SyntheticGroup[] = ['A', 'B'];
  return groups.map((group) => {
    const inGroup = pairs.filter((pair) => pair.group === group);
    const verdicts = inGroup.map((pair) => verdict(pair, threshold));
    return {
      group,
      pairs: inGroup.length,
      falseMatches: verdicts.filter((entry) => entry === 'false-match').length,
      missedMatches: verdicts.filter((entry) => entry === 'missed-match').length,
    };
  });
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

/** The whole result as one sentence, for screen readers. */
export function describeThreshold(threshold: number): string {
  const parts = groupErrors(threshold).map((errors) =>
    `group ${errors.group}: ${plural(errors.falseMatches, 'false match', 'false matches')}, ${plural(errors.missedMatches, 'missed match', 'missed matches')}`,
  );
  return `Threshold ${threshold.toFixed(2)}. Simulated results, ${parts.join('; ')}.`;
}
