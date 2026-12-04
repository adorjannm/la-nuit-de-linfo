'use client';

import Link from 'next/link';
import { useRef, useState, type ComponentType } from 'react';
import { isGalleryComplete } from '@/domain/completion';
import { STATIONS, STRATEGY_IDS } from '@/domain/constants';
import { getInvestmentTier } from '@/domain/decisions';
import type { Exhibit, Gallery, GalleryProgress, Station, StrategyId } from '@/domain/types';
import { ArchiveIntake } from '@/features/challenges/evidence/archive-intake';
import { useIsHydrated } from '@/state/hydration';
import { selectStorageAvailable, useVisitorStore, visitorStore } from '@/state/visitor-store';
import { GaiaSensorEntry } from '@/features/challenges/gaia/sensor-entry';
import { ExhibitDetails, FutureContext, GalleryPanel, StrategyForm } from './gallery-panel';
import styles from './gallery.module.css';

const stationLabels: Record<Station, string> = { past: 'Past', present: 'Present', future: 'Future' };

export interface GalleryRoomProps {
  exhibits: Record<Station, Exhibit>;
  progress: GalleryProgress;
  ready: boolean;
  onOpenStation: (station: Station, opener: HTMLButtonElement) => void;
  onOpenDilemma: (opener: HTMLButtonElement) => void;
}

function AccessibleRoom({ exhibits, progress, ready, onOpenStation, onOpenDilemma }: GalleryRoomProps) {
  return (
    <>
      <section aria-labelledby="gallery-stations">
        <h2 className={styles.sectionTitle} id="gallery-stations">Explore the stations</h2>
        <ul className={styles.stations}>
          {STATIONS.map((station) => (
            <li key={station}>
              <button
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
                    {stationLabels[station]}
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

interface GalleryShellProps {
  gallery: Gallery;
  preview?: boolean;
  navigationLink?: { href: string; label: string };
  RoomView?: ComponentType<GalleryRoomProps>;
  onExhibitOpened?: (station: Station) => void;
}

export function GalleryShell({
  gallery,
  preview = false,
  navigationLink,
  RoomView,
  onExhibitOpened,
}: GalleryShellProps) {
  const ready = useIsHydrated();
  const storageAvailable = useVisitorStore(selectStorageAvailable);
  const progress = useVisitorStore((state) => state.galleries[gallery.id]);
  const [activePanel, setActivePanel] = useState<Station | 'decision' | null>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const future = gallery.future[progress.strategy ?? STRATEGY_IDS[0]];
  const exhibits = { past: gallery.past, present: gallery.present, future: future.exhibit };
  const selectedExhibit = activePanel && activePanel !== 'decision' ? exhibits[activePanel] : null;
  const strategy = gallery.dilemma.options.find((option) => option.id === progress.strategy);

  function openPanel(panel: Station | 'decision', opener: HTMLButtonElement) {
    openerRef.current = opener;
    setActivePanel(panel);
  }

  function closePanel() {
    setActivePanel(null);
    openerRef.current?.focus();
  }

  function confirmStrategy(strategyId: StrategyId) {
    visitorStore.getState().setStrategy(gallery.id, strategyId);
  }

  const room: GalleryRoomProps = {
    exhibits,
    progress,
    ready,
    onOpenStation: openPanel,
    onOpenDilemma: (opener) => openPanel('decision', opener),
  };

  const intro = (
    <>
      {(preview || navigationLink) && (
        <nav className={styles.navigation} aria-label="Gallery navigation">
          {navigationLink && <Link href={navigationLink.href}>{navigationLink.label}</Link>}
          {preview && <span className={styles.preview}>Demo exhibits</span>}
        </nav>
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
    </>
  );

  return (
    // The site header already links back to the Atrium, so the room adds no second link.
    <main
      id="main"
      className={`surface-room ${styles.gallery}${RoomView ? ` ${styles.spatialGallery}` : ''}`}
      data-gallery={gallery.id}
    >
      {/* A spatial room is the page: its intro floats over the stage on wide screens. */}
      {RoomView ? <div className={styles.spatialIntro}>{intro}</div> : intro}

      {RoomView ? <RoomView {...room} /> : (
        <>
          <AccessibleRoom {...room} />
          <ArchiveIntake galleryId={gallery.id} />
        </>
      )}

      <GaiaSensorEntry galleryId={gallery.id} />
      {selectedExhibit && (
        <GalleryPanel
          title={selectedExhibit.title}
          period={activePanel === 'future'
            ? (strategy ? 'Possible 2046 scenario' : 'Possible 2046 scenario · strategy preview')
            : selectedExhibit.yearLabel}
          onOpened={() => {
            visitorStore.getState().markVisited(gallery.id, selectedExhibit.period);
            onExhibitOpened?.(selectedExhibit.period);
          }}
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
