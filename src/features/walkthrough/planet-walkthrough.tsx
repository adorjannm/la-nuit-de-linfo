'use client';

import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { useReducedMotion } from 'motion/react';
import { STATIONS, galleryRoute } from '@/domain/constants';
import type { Gallery, Station } from '@/domain/types';
import { emitCuratorEvent } from '@/features/aura/events';
import { GalleryShell, type GalleryRoomProps } from '@/features/gallery/gallery-shell';
import type { WalkthroughView } from './walkthrough-scene';
import styles from './walkthrough.module.css';

const WalkthroughScene = dynamic(() => import('./walkthrough-scene'), { ssr: false });

const stationNames: Record<Station, string> = {
  past: 'Past',
  present: 'Present',
  future: 'Future',
};

const viewLabels: Record<WalkthroughView, string> = {
  'third-person': 'Third-person view',
  transitioning: 'Switching to first person…',
  'first-person': 'First-person view',
};

function WalkthroughRoom({ exhibits, progress, ready, onOpenStation, onOpenDilemma }: GalleryRoomProps) {
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [destination, setDestination] = useState<Station | null>(null);
  const [arrived, setArrived] = useState<Station | null>(null);
  const [view, setView] = useState<WalkthroughView>('third-person');
  const reducedMotion = useReducedMotion() === true;
  const atDestination = sceneStatus !== 'ready' || reducedMotion || arrived === destination;
  const currentStation = atDestination ? destination : null;
  const currentExhibit = currentStation ? exhibits[currentStation] : null;
  const location = currentStation
    ? `Arrived at the ${stationNames[currentStation]} station`
    : destination ? `Walking to the ${stationNames[destination]} station` : 'At the entrance';

  const chooseStation = useCallback((station: Station) => {
    if (!ready || destination === station) return;
    setArrived(null);
    setDestination(station);
  }, [destination, ready]);

  const handleAvailabilityChange = useCallback((available: boolean) => {
    setSceneStatus(available ? 'ready' : 'unavailable');
  }, []);

  return (
    // On wide screens the stage and the HUD share one grid cell; on narrow ones the HUD follows the stage.
    <section id="walkthrough" className={styles.walkthrough} aria-label="Planet walkthrough">
      <div className={styles.stage} data-testid="walkthrough-stage" data-view={sceneStatus === 'ready' ? view : undefined}>
        <div className={styles.canvas} aria-hidden="true">
          <WalkthroughScene
            destination={destination}
            arrived={currentStation}
            onSelectStation={chooseStation}
            onArrive={setArrived}
            onViewChange={setView}
            onAvailabilityChange={handleAvailabilityChange}
            reducedMotion={reducedMotion}
          />
        </div>
        <div className={styles.scrim} aria-hidden="true" />
        {sceneStatus !== 'ready' && (
          <div className={styles.sceneNotice} role="status">
            {sceneStatus === 'loading' ? 'Loading the room…' : '3D is unavailable on this device.'}
            <p>Use the station buttons to explore the exhibits.</p>
          </div>
        )}
        {sceneStatus === 'ready' && (
          <div className={styles.hints}>
            <p className={styles.instructions}>
              <strong>{viewLabels[view]}</strong>
              <span aria-hidden={view === 'transitioning'}>Drag to look around, or select a plinth to walk over.</span>
            </p>
            {reducedMotion && (
              <p className={styles.motionNotice} data-testid="reduced-motion-notice">
                <strong>Reduced motion is on.</strong> Your visitor moves straight to each station.
                Turn off reduced motion in your system settings to watch the walk. Remote Desktop
                sessions often switch it on.
              </p>
            )}
          </div>
        )}
      </div>

      <div className={styles.hud}>
        {currentStation && currentExhibit && (
          <div className={styles.exhibitPrompt} key={currentStation}>
            <div>
              <p className={styles.exhibitPeriod}>
                {stationNames[currentStation]}, {currentExhibit.yearLabel}
              </p>
              <h2>{currentExhibit.title}</h2>
            </div>
            <button
              type="button"
              className={styles.exhibitButton}
              aria-haspopup="dialog"
              onClick={(event) => onOpenStation(currentStation, event.currentTarget)}
            >
              Open exhibit
            </button>
          </div>
        )}
        <div className={styles.dock} aria-label="Station controls" role="group">
          <p className={styles.location} role="status">{location}</p>
          <div className={styles.dockRow}>
            <ul className={styles.stations}>
              {STATIONS.map((station) => {
                const visited = progress.visited.includes(station);
                return (
                  <li key={station}>
                    <button
                      type="button"
                      aria-label={`Walk to ${stationNames[station]}`}
                      aria-describedby={`walkthrough-${station}-detail`}
                      aria-pressed={destination === station}
                      disabled={!ready}
                      onClick={() => chooseStation(station)}
                    >
                      <span className={styles.stationName}>
                        {stationNames[station]}
                        {visited && <span className={styles.visitedMark} aria-hidden="true" />}
                      </span>
                      <span id={`walkthrough-${station}-detail`} className={styles.stationYear}>
                        {exhibits[station].yearLabel}
                        {visited && <span className="sr-only">, visited</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              className={styles.strategy}
              aria-haspopup="dialog"
              disabled={!ready}
              onClick={(event) => onOpenDilemma(event.currentTarget)}
            >
              {progress.strategy === null ? 'Choose a strategy' : 'Review your strategy'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PlanetWalkthrough({ gallery }: { gallery: Gallery }) {
  return (
    <GalleryShell
      gallery={gallery}
      navigationLink={{ href: galleryRoute(gallery.id), label: 'Back to the Planet gallery' }}
      RoomView={WalkthroughRoom}
      onExhibitOpened={(station) => emitCuratorEvent({ type: 'exhibit-open', galleryId: gallery.id, station })}
    />
  );
}
