'use client';

import { createContext, useCallback, useContext, useMemo, useState, type MouseEvent } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import { STATIONS, galleryRoute } from '@/domain/constants';
import type { Gallery, Station } from '@/domain/types';
import { emitCuratorEvent } from '@/features/aura/events';
import { GalleryShell, type GalleryRoomProps } from '@/features/gallery/gallery-shell';
import { neighbours, type Neighbour } from './room-order';
import type { Doorway, WalkthroughView, Waypoint } from './walkthrough-scene';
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

const isDoorway = (waypoint: Waypoint | null): waypoint is Doorway => waypoint === 'previous' || waypoint === 'next';

interface RoomContext {
  gallery: Gallery;
  doors: Record<Doorway, Neighbour>;
}

// The shell renders the room view as a component, so the room reads its gallery from context.
const RoomContext = createContext<RoomContext | null>(null);

function WalkthroughRoom({ exhibits, progress, ready, onOpenStation, onOpenDilemma }: GalleryRoomProps) {
  const room = useContext(RoomContext);
  if (!room) throw new Error('WalkthroughRoom must render inside GalleryWalkthrough.');
  const { gallery, doors } = room;
  const router = useRouter();
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [destination, setDestination] = useState<Waypoint | null>(null);
  const [arrived, setArrived] = useState<Waypoint | null>(null);
  const [view, setView] = useState<WalkthroughView>('third-person');
  const reducedMotion = useReducedMotion() === true;
  const animated = sceneStatus === 'ready' && !reducedMotion;
  const atDestination = !animated || arrived === destination;
  const currentStation = atDestination && destination && !isDoorway(destination) ? destination : null;
  const currentExhibit = currentStation ? exhibits[currentStation] : null;
  const location = isDoorway(destination)
    ? `Walking to ${doors[destination].name}`
    : currentStation
      ? currentStation === 'future'
        ? 'At the Future arch'
        : `Arrived at the ${stationNames[currentStation]} station`
      : destination ? `Walking to the ${stationNames[destination]} station` : 'At the entrance';

  const chooseWaypoint = useCallback((waypoint: Waypoint) => {
    if (!ready || destination === waypoint) return;
    setArrived(null);
    setDestination(waypoint);
  }, [destination, ready]);

  const handleArrive = useCallback((waypoint: Waypoint) => {
    setArrived(waypoint);
    if (isDoorway(waypoint)) router.push(doors[waypoint].href);
  }, [doors, router]);

  // With the scene animating, a doorway link walks the visitor through the door before the page changes.
  function walkThroughDoor(event: MouseEvent<HTMLAnchorElement>, doorway: Doorway) {
    if (!animated || !ready || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    chooseWaypoint(doorway);
  }

  const handleAvailabilityChange = useCallback((available: boolean) => {
    setSceneStatus(available ? 'ready' : 'unavailable');
  }, []);

  const accents = useMemo(() => ({
    accent: gallery.theme.accent,
    previousAccent: doors.previous.accent,
    nextAccent: doors.next.accent,
  }), [gallery.theme.accent, doors]);
  const doorLabels = useMemo(() => ({ previous: doors.previous.name, next: doors.next.name }), [doors]);

  return (
    // On wide screens the stage and the HUD share one grid cell; on narrow ones the HUD follows the stage.
    <section id="walkthrough" className={styles.walkthrough} aria-label={`${gallery.title} room`}>
      <div className={styles.stage} data-testid="walkthrough-stage" data-view={sceneStatus === 'ready' ? view : undefined}>
        <div className={styles.canvas} aria-hidden="true">
          <WalkthroughScene
            galleryId={gallery.id}
            accents={accents}
            doorLabels={doorLabels}
            destination={destination}
            arrived={atDestination ? destination : null}
            onSelectWaypoint={chooseWaypoint}
            onArrive={handleArrive}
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
              <span aria-hidden={view === 'transitioning'}>
                Drag to look around. Select a plinth to walk over, or a side door to change rooms.
              </span>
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
              {currentStation === 'future' && (
                <p className={styles.exhibitNote}>Every gallery&apos;s 2046 meets in the Hall of Tomorrow.</p>
              )}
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
        <div className={styles.dock}>
          <nav className={styles.rooms} aria-label="Rooms">
            {/* Same sides as the doorways in the room: next on the left, previous on the right. */}
            <Link href={doors.next.href} className={styles.roomLink} onClick={(event) => walkThroughDoor(event, 'next')}>
              <span className={styles.roomDirection}>Next room</span>
              {doors.next.name}
            </Link>
            <p className={styles.location} role="status">{location}</p>
            <Link href={doors.previous.href} className={`${styles.roomLink} ${styles.roomEnd}`} onClick={(event) => walkThroughDoor(event, 'previous')}>
              <span className={styles.roomDirection}>Previous room</span>
              {doors.previous.name}
            </Link>
          </nav>
          <div className={styles.dockRow} role="group" aria-label="Station controls">
            <ul className={styles.stations}>
              {STATIONS.map((station) => {
                const visited = progress.visited.includes(station);
                return (
                  <li key={station} className={station === 'future' ? styles.futureStop : undefined}>
                    <button
                      type="button"
                      aria-label={`Walk to ${stationNames[station]}`}
                      aria-describedby={`walkthrough-${station}-detail`}
                      aria-pressed={destination === station}
                      disabled={!ready}
                      onClick={() => chooseWaypoint(station)}
                    >
                      <span className={styles.stationName}>
                        {stationNames[station]}
                        {visited && <span className={styles.visitedMark} aria-hidden="true" />}
                      </span>
                      <span id={`walkthrough-${station}-detail`} className={styles.stationYear}>
                        {station === 'future' ? 'Through the arch' : exhibits[station].yearLabel}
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

export function GalleryWalkthrough({ gallery }: { gallery: Gallery }) {
  const room = useMemo(() => {
    const { previous, next } = neighbours(gallery.id);
    return { gallery, doors: { previous, next } };
  }, [gallery]);
  return (
    <RoomContext.Provider value={room}>
      <GalleryShell
        gallery={gallery}
        navigationLink={{ href: galleryRoute(gallery.id), label: `Back to the ${gallery.title.replace(/^The /, '')} gallery` }}
        RoomView={WalkthroughRoom}
        onExhibitOpened={(station) => emitCuratorEvent({ type: 'exhibit-open', galleryId: gallery.id, station })}
      />
    </RoomContext.Provider>
  );
}
