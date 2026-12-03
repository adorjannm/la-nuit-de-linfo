import type { CuratorEvent } from '@/domain/types';

type CuratorListener = (event: CuratorEvent) => void;

const listeners = new Set<CuratorListener>();

/** Call from client interactions once the action has occurred. */
export function emitCuratorEvent(event: CuratorEvent): void {
  for (const listener of listeners) listener(event);
}

export function subscribeToCuratorEvents(listener: CuratorListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
