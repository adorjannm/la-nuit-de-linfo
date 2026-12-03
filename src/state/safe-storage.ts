/**
 * localStorage wrapper that never throws. Storage can be missing (prerender), blocked
 * (privacy modes, disabled cookies) or full; the visit then continues in memory and
 * `onFailure` lets the store tell the visitor that saving is unavailable.
 */
import type { StateStorage } from 'zustand/middleware';

const PROBE_KEY = 'museum2046:probe';

export function getBrowserStorage(): StateStorage | null {
  try {
    if (typeof window === 'undefined') return null;
    const storage = window.localStorage;
    storage.setItem(PROBE_KEY, '1');
    storage.removeItem(PROBE_KEY);
    return storage;
  } catch {
    return null;
  }
}

export interface SafeStorage extends StateStorage<void> {
  /** Writes are ignored until hydration has read the stored value (prevents clobbering it). */
  enableWrites(): void;
}

export function createSafeStorage(
  resolve: () => StateStorage | null,
  onFailure: () => void,
): SafeStorage {
  let cached: StateStorage | null = null;
  let writable = false;

  const get = (): StateStorage | null => {
    if (cached) return cached;
    cached = resolve();
    if (!cached) onFailure();
    return cached;
  };

  return {
    enableWrites() {
      writable = true;
    },
    getItem(name) {
      try {
        const value = get()?.getItem(name) ?? null;
        return typeof value === 'string' || value === null ? value : null;
      } catch {
        onFailure();
        return null;
      }
    },
    setItem(name, value) {
      if (!writable) return;
      try {
        get()?.setItem(name, value);
      } catch {
        onFailure();
      }
    },
    removeItem(name) {
      try {
        get()?.removeItem(name);
      } catch {
        onFailure();
      }
    },
  };
}
