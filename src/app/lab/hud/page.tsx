'use client';

import { useEffect } from 'react';
import { TOPIC_IDS, type Overlay, type RoomId } from '@/features/tour/contracts';
import { TOPICS } from '@/features/tour/content';
import { TourHud } from '@/features/tour/hud/tour-hud';
import { hydrateTourStore, useTourStore } from '@/features/tour/state/tour-store';
import { useInstantTravel } from '@/features/tour/state/use-instant-travel';

const OVERLAYS = ['intro', 'decision', 'compare', 'audit', 'device', 'review', 'farewell', 'settings', 'map'] as const;

/**
 * HUD preview without the 3D engine: walks complete on a timer.
 *   ?demo=1               erase the first item of every undecided topic
 *   ?at=<room>:<waypoint> jump there
 *   ?overlay=<name>       open an overlay after the jump
 */
export default function HudLabPage() {
  useInstantTravel(true, 400);

  useEffect(() => {
    let cancelled = false;
    void hydrateTourStore().then(() => {
      if (cancelled) return;
      const store = useTourStore.getState();
      store.setSceneStatus('ready');
      const params = new URLSearchParams(window.location.search);
      if (params.get('demo') === '1') {
        for (const topic of TOPIC_IDS) store.erase(topic, TOPICS[topic].items[0].id);
      }
      const [room, waypoint] = (params.get('at') ?? '').split(':');
      if (room && waypoint) store.teleport({ room: room as RoomId, waypoint });
      const overlay = params.get('overlay');
      const known = OVERLAYS.find((name) => name === overlay) as Exclude<Overlay, null> | undefined;
      if (known) {
        if (!useTourStore.getState().started) store.start();
        store.openOverlay(known);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: 'radial-gradient(120% 90% at 50% 20%, #26303f 0%, #10141c 45%, #05060a 100%)',
      }}
    >
      <TourHud />
    </div>
  );
}
