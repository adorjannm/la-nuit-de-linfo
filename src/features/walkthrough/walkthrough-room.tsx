'use client';

import dynamic from 'next/dynamic';
import { useCallback, useId, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { STATIONS } from '@/domain/constants';
import type { Station } from '@/domain/types';
import type { WalkthroughSceneProps, WalkthroughView } from './walkthrough-scene';
import styles from './walkthrough.module.css';

const WalkthroughScene = dynamic(() => import('./walkthrough-scene'), { ssr: false });

const defaultStationNames: Record<Station, string> = {
  past: 'Past',
  present: 'Present',
  future: 'Future',
};

const viewLabels: Record<WalkthroughView, string> = {
  'third-person': 'Third-person view',
  transitioning: 'Switching to first person…',
  'first-person': 'First-person view',
};

interface WalkthroughRoomProps {
  label: string;
  exhibits: Record<Station, { yearLabel: string; title: string }>;
  stationNames?: Record<Station, string>;
  variant?: WalkthroughSceneProps['variant'];
  ready?: boolean;
  visited?: readonly Station[];
  onOpenStation: (station: Station, trigger: HTMLButtonElement) => void;
  extraControls?: ReactNode;
}

export function WalkthroughRoom({
  label,
  exhibits,
  stationNames = defaultStationNames,
  variant,
  ready = true,
  visited,
  onOpenStation,
  extraControls,
}: WalkthroughRoomProps) {
  const detailId = useId();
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
    <section className={styles.walkthrough} aria-label={label} data-variant={variant}>
      {sceneStatus === 'ready' && (
        <p className={styles.instructions}>
          <strong>{viewLabels[view]}</strong>
          <span aria-hidden={view === 'transitioning'}>Drag to look around. Select a plinth to walk over.</span>
        </p>
      )}
      <div className={styles.stage} data-testid="walkthrough-stage" data-view={sceneStatus === 'ready' ? view : undefined}>
        <div className={styles.canvas} aria-hidden="true">
          <WalkthroughScene
            variant={variant}
            destination={destination}
            arrived={currentStation}
            onSelectStation={chooseStation}
            onArrive={setArrived}
            onViewChange={setView}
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
                aria-describedby={`${detailId}-${station}`}
                aria-pressed={destination === station}
                disabled={!ready}
                onClick={() => chooseStation(station)}
              >
                {stationNames[station]}
                <span id={`${detailId}-${station}`}>
                  {exhibits[station].yearLabel}
                  {visited?.includes(station) && <span className="sr-only">, visited</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {extraControls}
      </div>
    </section>
  );
}
