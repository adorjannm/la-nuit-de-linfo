'use client';

import { useEffect } from 'react';
import { isGateOpen } from '../layout';
import { useTourStore } from '../state/tour-store';
import { MuseumAudio } from './engine';

/**
 * The museum's sound, synthesised in the browser. Renders nothing. One AudioContext, created only
 * after a user gesture and only while `settings.sound` is true; closed when sound is turned off.
 */
export function TourAudio() {
  useEffect(() => {
    let audio: MuseumAudio | null = null;
    let waiting = false;

    const unlisten = () => {
      window.removeEventListener('pointerdown', onGesture, true);
      window.removeEventListener('keydown', onGesture, true);
    };

    const stop = () => {
      audio?.close();
      audio = null;
      if (waiting) {
        waiting = false;
        unlisten();
      }
    };

    const start = () => {
      const state = useTourStore.getState();
      audio = new MuseumAudio();
      audio.setRoom(state.location.room);
      if (state.travel) audio.startSteps();
      if (document.hidden) audio.suspend();
      else audio.resume();
    };

    const sync = () => {
      if (!useTourStore.getState().settings.sound) {
        stop();
        return;
      }
      if (audio || waiting || typeof AudioContext === 'undefined') return;
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) {
        waiting = true;
        window.addEventListener('pointerdown', onGesture, true);
        window.addEventListener('keydown', onGesture, true);
        return;
      }
      start();
    };

    function onGesture() {
      if (!waiting) return;
      waiting = false;
      unlisten();
      sync();
    }

    const unsubscribe = useTourStore.subscribe((state, prev) => {
      if (state.settings.sound !== prev.settings.sound) sync();
      if (!audio) return;
      if (state.location.room !== prev.location.room) audio.setRoom(state.location.room);
      if (Boolean(state.travel) !== Boolean(prev.travel)) {
        if (state.travel) audio.startSteps();
        else audio.stopSteps();
      }
      if (state.overlay !== prev.overlay) audio.tick();
      if (Object.keys(state.deletions).length > Object.keys(prev.deletions).length) {
        audio.erasure();
        if (isGateOpen(state.location.room, state.deletions)) audio.gate(1.8);
      }
    });

    const onVisibility = () => {
      if (!audio) return;
      if (document.hidden) audio.suspend();
      else audio.resume();
    };
    document.addEventListener('visibilitychange', onVisibility);

    sync();
    return () => {
      unsubscribe();
      document.removeEventListener('visibilitychange', onVisibility);
      stop();
    };
  }, []);

  return null;
}
