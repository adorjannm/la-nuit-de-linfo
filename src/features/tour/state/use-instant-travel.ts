'use client';

import { useEffect } from 'react';
import { useTourStore } from './tour-store';

/**
 * Completes every walk without a camera: for devices without WebGL and for HUD previews.
 * The movement protocol stays the same; arrival simply happens after `delayMs`.
 * Arriving at a door starts the next leg, which this completes too.
 */
export function useInstantTravel(enabled: boolean, delayMs = 0): void {
  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const complete = () => {
      const { travel, arrive } = useTourStore.getState();
      if (travel) arrive(travel);
    };
    const schedule = () => {
      clearTimeout(timer);
      if (useTourStore.getState().travel) timer = setTimeout(complete, delayMs);
    };
    schedule();
    const unsubscribe = useTourStore.subscribe((state, previous) => {
      if (state.travel !== previous.travel) schedule();
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [enabled, delayMs]);
}
