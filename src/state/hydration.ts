'use client';

/**
 * Explicit client-side hydration of persisted visitor state.
 * Static HTML always renders the default (not-started, locked) state; stored progress is
 * applied only after mount, so server and first client render match.
 */
import { useEffect } from 'react';
import { selectIsHydrated, useVisitorStore, visitorStore } from './visitor-store';

/** Mounted once in the root layout. Renders nothing. */
export function VisitorStateHydrator(): null {
  useEffect(() => {
    if (!visitorStore.persist.hasHydrated()) void visitorStore.persist.rehydrate();
  }, []);
  return null;
}

/**
 * False during prerender and until stored input has been read. Gated routes (Hall, letter)
 * must render a neutral loading state while this is false — never unlocked content.
 */
export function useIsHydrated(): boolean {
  return useVisitorStore(selectIsHydrated);
}
