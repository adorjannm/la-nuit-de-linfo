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

/* Actions a message can carry: a button that does something in the app, not only a link. */
const actions = new Map<string, () => void>();

/** Register what a message's button does. Returns the unregister function. */
export function registerCuratorAction(id: string, run: () => void): () => void {
  actions.set(id, run);
  return () => {
    if (actions.get(id) === run) actions.delete(id);
  };
}

/** Run a registered action. False if nothing answers to `id` any more. */
export function runCuratorAction(id: string): boolean {
  const run = actions.get(id);
  if (!run) return false;
  run();
  return true;
}
