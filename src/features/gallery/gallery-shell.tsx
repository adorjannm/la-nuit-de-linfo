'use client';

import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import { isGalleryComplete } from '@/domain/completion';
import { STATIONS, STRATEGY_IDS } from '@/domain/constants';
import { getInvestmentTier } from '@/domain/decisions';
import type { Exhibit, Gallery, GalleryProgress, Station, StrategyId } from '@/domain/types';
import { emitCuratorEvent } from '@/features/aura/events';
import { ArchiveIntake } from '@/features/challenges/evidence/archive-intake';
import { useIsHydrated } from '@/state/hydration';
import { selectStorageAvailable, useVisitorStore, visitorStore } from '@/state/visitor-store';
import { GaiaSensorEntry } from '@/features/challenges/gaia/sensor-entry';
import { ExhibitDetails, FutureContext, GalleryPanel, StrategyForm } from './gallery-panel';
import { roomLabels, type RoomLook, type RoomTarget } from './room-view';
import { SpatialRoomBoundary } from './spatial-room-boundary';
import styles from './gallery.module.css';

const SpatialRoom = dynamic(() => import('./spatial-room'), {
  ssr: false,
  loading: () => <p role="status">Loading the spatial view…</p>,
});

type RoomPanel = Station | 'decision';

interface AccessibleRoomProps {
  exhibits: Record<Station, Exhibit>;
  progress: GalleryProgress;
  ready: boolean;
  onOpenStation: (station: Station, opener: HTMLButtonElement) => void;
  onOpenDilemma: (opener: HTMLButtonElement) => void;
  registerControl: (panel: RoomPanel, control: HTMLButtonElement | null) => void;
}

function AccessibleRoom({ exhibits, progress, ready, onOpenStation, onOpenDilemma, registerControl }: AccessibleRoomProps) {
  return (
    <>
      <section aria-labelledby="gallery-stations">
        <h2 className={styles.sectionTitle} id="gallery-stations">Explore the stations</h2>
        <ul className={styles.stations}>
          {STATIONS.map((station) => (
            <li key={station}>
              <button
                ref={(control) => registerControl(station, control)}
                type="button"
                className={styles.station}
                aria-haspopup="dialog"
                disabled={!ready}
                onClick={(event) => onOpenStation(station, event.currentTarget)}
              >
                <span className={styles.frame} aria-hidden="true">
                  <span className={styles.mat}>
                    <span className={styles.artwork} data-period={station} />
                  </span>
                </span>
                <span className={styles.label}>
                  {/* The hidden separator keeps "Past · 2006–2025" apart for screen readers. */}
                  <span className={styles.period}>
                    {roomLabels[station]}
                    <span className="sr-only"> · </span>
                    <span className={styles.year}>{exhibits[station].yearLabel}</span>
                  </span>
                  <span className={styles.stationTitle}>{exhibits[station].title}</span>
                  {station === 'future' && (
                    <span className={styles.scenarioNote}>Possible scenario, not a prediction</span>
                  )}
                  <span
                    className={`${styles.stationAction} ${progress.visited.includes(station) ? styles.visited : ''}`}
                  >
                    {progress.visited.includes(station) ? 'Revisit exhibit' : 'Open exhibit'}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.decision} aria-labelledby="gallery-decision">
        <div>
          <h2 className={styles.sectionTitle} id="gallery-decision">Decision chamber</h2>
          <p>Choose the strategy that shapes your future exhibit.</p>
        </div>
        <button
          ref={(control) => registerControl('decision', control)}
          type="button"
          className={styles.primary}
          aria-haspopup="dialog"
          disabled={!ready}
          onClick={(event) => onOpenDilemma(event.currentTarget)}
        >
          {progress.strategy === null ? 'Choose a strategy' : 'Review your strategy'}
        </button>
      </section>
    </>
  );
}

export function GalleryShell({ gallery, preview = false }: { gallery: Gallery; preview?: boolean }) {
  const ready = useIsHydrated();
  const storageAvailable = useVisitorStore(selectStorageAvailable);
  const navigation = useVisitorStore((state) => state.preferences.navigation);
  const setNavigation = useVisitorStore((state) => state.setNavigation);
  const progress = useVisitorStore((state) => state.galleries[gallery.id]);
  const [roomTarget, setRoomTarget] = useState<RoomTarget>('entrance');
  const lookRef = useRef<RoomLook>({ yaw: 0, pitch: 0 });
  const [activePanel, setActivePanel] = useState<RoomPanel | null>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const accessibleControlsRef = useRef<Partial<Record<RoomPanel, HTMLButtonElement | null>>>({});
  const future = gallery.future[progress.strategy ?? STRATEGY_IDS[0]];
  const exhibits = { past: gallery.past, present: gallery.present, future: future.exhibit };
  const selectedExhibit = activePanel && activePanel !== 'decision' ? exhibits[activePanel] : null;
  const strategy = gallery.dilemma.options.find((option) => option.id === progress.strategy);

  function moveInRoom(target: RoomTarget) {
    lookRef.current = { yaw: 0, pitch: 0 };
    setRoomTarget(target);
  }

  function turnInRoom(dx: number, dy: number) {
    const look = lookRef.current;
    look.yaw = Math.max(-0.57, Math.min(0.57, look.yaw - dx * 0.005));
    look.pitch = Math.max(-0.32, Math.min(0.32, look.pitch - dy * 0.005));
  }

  function registerAccessibleControl(panel: RoomPanel, control: HTMLButtonElement | null) {
    accessibleControlsRef.current[panel] = control;
  }

  function openPanel(panel: RoomPanel, opener: HTMLButtonElement) {
    openerRef.current = opener;
    setActivePanel(panel);
  }

  function closePanel() {
    setActivePanel(null);
    const opener = openerRef.current;
    if (opener?.isConnected) opener.focus();
    else if (activePanel) accessibleControlsRef.current[activePanel]?.focus();
  }

  function confirmStrategy(strategyId: StrategyId) {
    visitorStore.getState().setStrategy(gallery.id, strategyId);
  }

  function recordOpenedStation(station: Station) {
    const previous = visitorStore.getState();
    previous.markVisited(gallery.id, station);
    const current = visitorStore.getState();
    const completedNow = !isGalleryComplete(previous.galleries[gallery.id])
      && isGalleryComplete(current.galleries[gallery.id]);

    // AURA already publishes the completion message for this visit.
    if (!completedNow) emitCuratorEvent({ type: 'exhibit-open', galleryId: gallery.id, station });
  }

  return (
    // The site header already links back to the Atrium, so the room adds no second link.
    <main id="main" className={`surface-room ${styles.gallery}`} data-gallery={gallery.id}>
      {preview && (
        <div className={styles.navigation}>
          <span className={styles.preview}>Demo exhibits</span>
        </div>
      )}
      <header className={styles.heading}>
        <h1>{gallery.title}</h1>
        <p>{gallery.description}</p>
      </header>
      <div className={styles.progress} role="status">
        <span>{progress.visited.length} of {STATIONS.length} stations visited</span>
        {strategy ? (
          <span>
            Strategy confirmed<span className="sr-only"> · </span>
            <span className={styles.strategyName}>{strategy.label}</span>
          </span>
        ) : (
          <span>Strategy pending</span>
        )}
        {isGalleryComplete(progress) && <strong>Gallery complete</strong>}
      </div>
      {!storageAvailable && (
        <p role="status" className={styles.storage}>
          Saving is unavailable. Progress lasts until you close or reload this page.
        </p>
      )}

      <div className={styles.modeSwitch} role="group" aria-label="Gallery view">
        <button type="button" className={styles.secondary} aria-pressed={navigation === 'immersive'} disabled={!ready}
          onClick={() => setNavigation('immersive')}>
          Spatial view
        </button>
        <button type="button" className={styles.secondary} aria-pressed={navigation === 'accessible'} disabled={!ready}
          onClick={() => setNavigation('accessible')}>
          Accessible view
        </button>
      </div>
      {ready && navigation === 'immersive' && (
        <SpatialRoomBoundary>
          <SpatialRoom
            theme={gallery.theme}
            target={roomTarget}
            look={lookRef}
            onMove={moveInRoom}
            onTurn={turnInRoom}
            onOpenStation={openPanel}
            onOpenDilemma={(opener) => openPanel('decision', opener)}
          />
        </SpatialRoomBoundary>
      )}
      <AccessibleRoom
        exhibits={exhibits}
        progress={progress}
        ready={ready}
        onOpenStation={openPanel}
        onOpenDilemma={(opener) => openPanel('decision', opener)}
        registerControl={registerAccessibleControl}
      />
      {/* Data Detective (D5): synthetic record, Planet only, apart from stations and decision. */}
      <ArchiveIntake galleryId={gallery.id} />

      <GaiaSensorEntry galleryId={gallery.id} />
      {selectedExhibit && (
        <GalleryPanel
          key={selectedExhibit.period}
          title={selectedExhibit.title}
          period={activePanel === 'future'
            ? (strategy ? 'Possible 2046 scenario' : 'Possible 2046 scenario · strategy preview')
            : selectedExhibit.yearLabel}
          onOpened={() => recordOpenedStation(selectedExhibit.period)}
          onClose={closePanel}
        >
          <ExhibitDetails exhibit={selectedExhibit} />
          {activePanel === 'future' && <FutureContext scenario={future} tier={getInvestmentTier(progress.investment)} />}
        </GalleryPanel>
      )}
      {activePanel === 'decision' && (
        <GalleryPanel title="Decision chamber" onClose={closePanel}>
          <StrategyForm dilemma={gallery.dilemma} confirmed={progress.strategy} onConfirm={confirmStrategy} />
        </GalleryPanel>
      )}
    </main>
  );
}
