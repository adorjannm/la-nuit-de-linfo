/**
 * Logs a Bug dans la matrice find, from a spot in the museum or a solved field-notes card. Uses
 * the existing store action and curator event only; no contract changes.
 */
import type { CuratorEvent } from '@/domain/types';
import { emitCuratorEvent } from '@/features/aura/events';
import { visitorStore, type VisitorStore } from '@/state/visitor-store';
import type { AnomalyId } from './anomalies';

export type LogResult = 'logged' | 'already' | 'not-ready';

export interface LogDependencies {
  store: { getState(): Pick<VisitorStore, 'isHydrated' | 'foundAnomalies' | 'findAnomaly'> };
  emit(event: CuratorEvent): void;
}

const appDependencies: LogDependencies = { store: visitorStore, emit: emitCuratorEvent };

/**
 * Records the find with `findAnomaly` (idempotent, persisted) and tells AURA once.
 * - `not-ready` until stored visits are hydrated: an earlier write would be overwritten when
 *   the stored record is merged in, so nothing is written or emitted.
 * - `already` when the find is in the notes: nothing is emitted again.
 */
export function logAnomaly(id: AnomalyId, dependencies: LogDependencies = appDependencies): LogResult {
  const state = dependencies.store.getState();
  if (!state.isHydrated) return 'not-ready';
  if (state.foundAnomalies.includes(id)) return 'already';
  state.findAnomaly(id);
  dependencies.emit({ type: 'anomaly-found', anomalyId: id });
  return 'logged';
}
