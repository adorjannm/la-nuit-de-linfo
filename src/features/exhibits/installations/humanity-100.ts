import { useSyncExternalStore } from 'react';
import {
  SOCIETY_INDICATOR_IDS,
  societyIndicators,
  type SocietyIndicator,
  type SocietyIndicatorId,
} from '@/content/indicators/society';

/*
 * Pure helpers and a tiny in-memory selection store for the Society gallery's
 * "Humanity in 100 People" installation. The HTML control (installations/society.tsx) and the
 * 3D figure grid (walkthrough/rooms/society.tsx) live in different React renderers, so they share
 * the selection through this module instead of React context. Nothing is persisted.
 */

export const GRID_SIZE = 10;
export const FIGURE_COUNT = GRID_SIZE * GRID_SIZE;

export type ObservationKey = 'historical' | 'latest';

export interface Humanity100Selection {
  indicator: SocietyIndicatorId;
  observation: ObservationKey;
}

/** How many of the 100 figures light up for a percentage: rounded, clamped to 0–100. */
export function litFigures(percent: number): number {
  if (!Number.isFinite(percent)) return 0;
  return Math.min(FIGURE_COUNT, Math.max(0, Math.round(percent)));
}

/** Formats a published percentage the way the plaque prints it ("73.6%"). */
export function formatPercent(percent: number): string {
  return `${Number.isInteger(percent) ? percent : percent.toFixed(1)}%`;
}

/** The plain-text reading of one observation, for screen readers and the plaque. */
export function describeObservation(indicator: SocietyIndicator, observation: ObservationKey): string {
  const { year, percent } = indicator[observation];
  return `In ${year}, about ${litFigures(percent)} of every 100 ${indicator.base} ${indicator.lit} (${formatPercent(percent)}).`;
}

/** Both observations, oldest first, as one sentence pair. */
export function describeChange(indicator: SocietyIndicator): string {
  return `${describeObservation(indicator, 'historical')} ${describeObservation(indicator, 'latest')}`;
}

/** Grid cell (row-major, front-left first) of figure `index`, centred on the origin. */
export function figureCell(index: number, spacing: number): [number, number] {
  const row = Math.floor(index / GRID_SIZE);
  const column = index % GRID_SIZE;
  const offset = ((GRID_SIZE - 1) * spacing) / 2;
  return [column * spacing - offset, offset - row * spacing];
}

/** The installation's text alternative: every indicator, both years, plainly stated. */
export function installationSummary(): string {
  return SOCIETY_INDICATOR_IDS.map((id) => `${societyIndicators[id].label}: ${describeChange(societyIndicators[id])}`).join(' ');
}

// --- Selection store ----------------------------------------------------------------------------

let selection: Humanity100Selection = { indicator: 'connectivity', observation: 'latest' };
const listeners = new Set<() => void>();

export function getHumanity100Selection(): Humanity100Selection {
  return selection;
}

export function setHumanity100Selection(next: Partial<Humanity100Selection>) {
  const merged = { ...selection, ...next };
  if (merged.indicator === selection.indicator && merged.observation === selection.observation) return;
  selection = merged;
  listeners.forEach((listener) => listener());
}

export function subscribeHumanity100(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The current selection, re-rendering on change. Same value on the server and the client. */
export function useHumanity100Selection(): Humanity100Selection {
  return useSyncExternalStore(subscribeHumanity100, getHumanity100Selection, getHumanity100Selection);
}
