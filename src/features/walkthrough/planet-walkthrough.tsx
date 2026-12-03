'use client';

import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { useReducedMotion } from 'motion/react';
import { STATIONS, galleryRoute } from '@/domain/constants';
import type { Gallery, Station } from '@/domain/types';
import { emitCuratorEvent } from '@/features/aura/events';
import { GalleryShell, type GalleryRoomProps } from '@/features/gallery/gallery-shell';
import styles from './walkthrough.module.css';

const WalkthroughScene = dynamic(() => import('./walkthrough-scene'), { ssr: false });

const stationNames: Record<Station, string> = {
  past: 'Past',
  present: 'Present',
  future: 'Future',
};

function WalkthroughRoom({ exhibits, progress, ready, onOpenStation, onOpenDilemma }: GalleryRoomProps) {
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [destination, setDestination] = useState<Station | null>(null);
  const [arrived, setArrived] = useState<Station | null>(null);
  const reducedMotion = useReducedMotion() === true;
  const currentStation = sceneStatus !== 'ready' || reducedMotion ? destination : arrived;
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
    <section className={styles.walkthrough} aria-label="Planet walkthrough">
      <div className={styles.stage}>
        <div className={styles.canvas} aria-hidden="true">
          <WalkthroughScene
            destination={destination}
            arrived={currentStation}
            onSelectStation={chooseStation}
            onArrive={setArrived}
            onAvailabilityChange={handleAvailabilityChange}
            reducedMotion={reducedMotion}
          />
        </div>
        {sceneStatus !== 'ready' && (
          <div className={styles.sceneNotice} role="status">
            {sceneStatus === 'loading' ? 'Loading the room…' : '3D is unavailable on this device.'}
            <p>Use the station buttons to explore the exhibits.</p>
          </div>
        )}
        {sceneStatus === 'ready' && (
          <p className={styles.instructions}>Drag to look around. Select a plinth to walk over.</p>
        )}
        {currentStation && currentExhibit && (
          <div className={styles.exhibitPrompt}>
            <div>
              <p>{currentExhibit.yearLabel}</p>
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
      </div>
      <div className={styles.stationNav} aria-label="Station controls" role="group">
        <p className={styles.location} role="status">{location}</p>
        <ul className={styles.stations}>
          {STATIONS.map((station) => (
            <li key={station}>
              <button
                type="button"
                aria-label={`Walk to ${stationNames[station]}`}
                aria-describedby={`walkthrough-${station}-detail`}
                aria-pressed={destination === station}
                disabled={!ready}
                onClick={() => chooseStation(station)}
              >
                {stationNames[station]}
                <span id={`walkthrough-${station}-detail`}>
                  {exhibits[station].yearLabel}
                  {progress.visited.includes(station) && <span className="sr-only">, visited</span>}
                </span>
              </button>
            </li>
          ))}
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
