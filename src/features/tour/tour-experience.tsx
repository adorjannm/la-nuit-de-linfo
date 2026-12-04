'use client';

import dynamic from 'next/dynamic';
import { Component, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { TourAddons } from './addons';
import { TOPICS } from './content';
import { ROOM_IDS, TOPIC_IDS, type RoomId } from './contracts';
import { TourHud } from './hud/tour-hud';
import { getServerProbe, getWebglProbe, resolveQuality, subscribeNever } from './scene/quality';
import { hydrateTourStore, useTourStore } from './state/tour-store';
import { useInstantTravel } from './state/use-instant-travel';
import styles from './tour.module.css';

const TourScene = dynamic(() => import('./scene/tour-scene'), { ssr: false });

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
function subscribeReducedMotion(notify: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}
const systemReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
const noReducedMotion = () => false;

const isRoomId = (value: string | undefined): value is RoomId => (ROOM_IDS as readonly string[]).includes(value ?? '');

/** `?demo=1` decides every room; `?at=<room>:<waypoint>` jumps there. For screenshots and tests. */
function applyDebugParameters(): void {
  const params = new URLSearchParams(window.location.search);
  if (params.get('demo') === '1') {
    const deletions = { ...useTourStore.getState().deletions };
    for (const topic of TOPIC_IDS) deletions[topic] ??= TOPICS[topic].items[0].id;
    useTourStore.setState({ deletions });
  }
  const [room, waypoint] = (params.get('at') ?? '').split(':');
  if (isRoomId(room) && waypoint) useTourStore.getState().teleport({ room, waypoint });
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    useTourStore.getState().setSceneStatus('unavailable');
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The page root of the 3D tour: one canvas, the HUD above it, and a visit that works without WebGL. */
export function TourExperience() {
  const room = useTourStore((state) => state.location.room);
  const waypoint = useTourStore((state) => state.location.waypoint);
  const moving = useTourStore((state) => state.travel !== null);
  const sceneStatus = useTourStore((state) => state.sceneStatus);
  const qualitySetting = useTourStore((state) => state.settings.quality);
  const motionSetting = useTourStore((state) => state.settings.motion);
  const probe = useSyncExternalStore(subscribeNever, getWebglProbe, getServerProbe);
  const systemReduced = useSyncExternalStore(subscribeReducedMotion, systemReducedMotion, noReducedMotion);

  const reducedMotion = motionSetting === 'reduced' || (motionSetting === 'system' && systemReduced);
  const quality = probe ? resolveQuality(probe, qualitySetting) : 'lite';
  const unavailable = sceneStatus === 'unavailable';
  const noWebgl = probe !== null && !probe.webgl;

  useEffect(() => {
    let cancelled = false;
    void hydrateTourStore().then(() => {
      if (!cancelled) applyDebugParameters();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (noWebgl) useTourStore.getState().setSceneStatus('unavailable');
  }, [noWebgl]);

  // Without a scene nobody walks the camera: complete every move at once so the HUD still works.
  useInstantTravel(unavailable);

  return (
    <div
      className={styles.stage}
      data-testid="tour-stage"
      data-room={room}
      data-waypoint={waypoint}
      data-moving={moving ? 'true' : 'false'}
      data-quality={quality}
      data-scene={sceneStatus}
    >
      {probe?.webgl && !unavailable ? (
        <SceneBoundary>
          <TourScene quality={quality} reducedMotion={reducedMotion} />
        </SceneBoundary>
      ) : null}
      {unavailable ? (
        <div className={styles.fallback}>
          <p>The 3D view is not available on this device. The whole visit continues with the guide on screen.</p>
        </div>
      ) : null}
      <TourHud />
      <TourAddons />
    </div>
  );
}
