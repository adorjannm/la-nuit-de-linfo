'use client';

import { useCallback, useMemo, useRef, useState, type MouseEvent } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import { ROOMS } from './rooms';
import { ROOM_INFO, neighbours, type RoomId } from './rooms/chain';
import type { Doorway } from './rooms/types';
import { targetKey, type Target, type WalkthroughView } from './walkthrough-scene';
import styles from './walkthrough.module.css';

const WalkthroughScene = dynamic(() => import('./walkthrough-scene'), { ssr: false });

const viewLabels: Record<WalkthroughView, string> = {
  'third-person': 'Third-person view',
  transitioning: 'Switching to first person…',
  'first-person': 'First-person view',
};

/** One walkable room: the 3D stage, with the room's title over it and its controls below. */
export function RoomWalkthrough({ id }: { id: RoomId }) {
  const room = ROOMS[id];
  const info = ROOM_INFO[id];
  const doors = useMemo(() => neighbours(id), [id]);
  const exhibits = useMemo(() => room.exhibits ?? [], [room.exhibits]);
  const router = useRouter();
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [destination, setDestination] = useState<Target | null>(null);
  const [arrived, setArrived] = useState<string | null>(null);
  const [view, setView] = useState<WalkthroughView>('third-person');
  const reducedMotion = useReducedMotion() === true;
  const animated = sceneStatus === 'ready' && !reducedMotion;
  const destinationKey = destination ? targetKey(destination) : null;
  const atDestination = !animated || arrived === destinationKey;
  const exhibit = destination?.kind === 'exhibit' ? exhibits.find((entry) => entry.id === destination.id) : undefined;
  const currentExhibit = atDestination ? exhibit : undefined;

  const location = !destination
    ? 'At the entrance'
    : destination.kind === 'door'
      ? `Walking to ${doors[destination.id].name}`
      : exhibit
        ? atDestination ? `At ${exhibit.title}` : `Walking to ${exhibit.title}`
        : atDestination ? 'Exploring the room' : 'Walking';

  // Stable, so the scene's context and memoised shell never re-render on a walk.
  const selected = useRef<string | null>(null);
  const select = useCallback((target: Target) => {
    const key = targetKey(target);
    if (selected.current === key) return;
    selected.current = key;
    setArrived(null);
    setDestination(target);
  }, []);

  const handleArrive = useCallback((key: string) => {
    setArrived(key);
    if (key.startsWith('door:')) router.push(doors[key.slice(5) as Doorway].href);
  }, [doors, router]);

  // With the scene animating, a room link walks the visitor through the doorway before the page changes.
  function walkThroughDoor(event: MouseEvent<HTMLAnchorElement>, doorway: Doorway) {
    if (!animated || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    select({ kind: 'door', id: doorway });
  }

  const handleAvailabilityChange = useCallback((available: boolean) => {
    setSceneStatus(available ? 'ready' : 'unavailable');
  }, []);

  const doorAccents = useMemo(() => ({ previous: doors.previous.accent, next: doors.next.accent }), [doors]);
  const doorLabels = useMemo(() => ({ previous: doors.previous.name, next: doors.next.name }), [doors]);

  return (
    <main id="main" className={`surface-room ${styles.page}`} data-room={id}>
      <header className={styles.intro}>
        <h1>{info.title}</h1>
        <p>{info.description}</p>
      </header>

      {/* On wide screens the stage and the HUD share one grid cell; on narrow ones the HUD follows the stage. */}
      <section id="walkthrough" className={styles.walkthrough} aria-label={`${info.title} room`}>
        <div className={styles.stage} data-testid="walkthrough-stage" data-view={sceneStatus === 'ready' ? view : undefined}>
          <div className={styles.canvas} aria-hidden="true">
            <WalkthroughScene
              room={room}
              accent={info.accent}
              doorAccents={doorAccents}
              doorLabels={doorLabels}
              destination={destination}
              arrived={atDestination ? destinationKey : null}
              onSelect={select}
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
              <p>Use the room controls to visit exhibits and change rooms.</p>
            </div>
          )}
          {sceneStatus === 'ready' && (
            <div className={styles.hints}>
              <p className={styles.instructions}>
                <strong>{viewLabels[view]}</strong>
                <span aria-hidden={view === 'transitioning'}>
                  Drag to look around. Click the floor to walk, or a doorway to change rooms.
                </span>
              </p>
              {reducedMotion && (
                <p className={styles.motionNotice} data-testid="reduced-motion-notice">
                  <strong>Reduced motion is on.</strong> Your visitor moves straight to each spot.
                  Turn off reduced motion in your system settings to watch the walk. Remote Desktop
                  sessions often switch it on.
                </p>
              )}
            </div>
          )}
        </div>

        <div className={styles.hud}>
          {currentExhibit && (
            <div className={styles.exhibitPrompt} key={currentExhibit.id}>
              <p className={styles.exhibitPeriod}>Exhibit</p>
              <h2>{currentExhibit.title}</h2>
              <p className={styles.exhibitNote}>{currentExhibit.description}</p>
            </div>
          )}
          <div className={styles.dock}>
            <nav className={styles.rooms} aria-label="Rooms">
              {/* Default doorways: next on the left wall, previous on the right. */}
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
            <div role="group" aria-label="Exhibits">
              {exhibits.length > 0 ? (
                <ul className={styles.stations}>
                  {exhibits.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        aria-pressed={destination?.kind === 'exhibit' && destination.id === entry.id}
                        onClick={() => select({ kind: 'exhibit', id: entry.id })}
                      >
                        <span className={styles.stationName}>
                          <span className="sr-only">Walk to </span>{entry.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>No exhibits in this room yet.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
