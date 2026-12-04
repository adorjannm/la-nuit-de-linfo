'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import { useIsHydrated } from '@/state/hydration';
import { useVisitorStore } from '@/state/visitor-store';
import { ROOMS } from './rooms';
import { buttonClasses } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ROOM_INFO, doorwayBack, isGalleryRoom, isRoomId, neighbourRoom, neighbours, type RoomId } from './rooms/chain';
import type { Doorway } from './rooms/types';
import { targetKey, type Target, type WalkthroughView } from './walkthrough-scene';
import styles from './walkthrough.module.css';

const WalkthroughScene = dynamic(() => import('./walkthrough-scene'), { ssr: false });

const viewLabels: Record<WalkthroughView, string> = {
  'third-person': 'Third-person view',
  transitioning: 'Switching to first person…',
  'first-person': 'First-person view',
};

/** Where the visitor stands on entering `room` from `from`: inside the doorway back, or at the entrance. */
function arrivalFrom(from: RoomId, room: RoomId): Target | null {
  const door = doorwayBack(from, room);
  return door ? { kind: 'arrival', id: `${from}:${door}`, door } : null;
}

/**
 * The walkable rooms, as one experience that outlives the pages: it sits in the rooms layout, so
 * the 3D scene, the visitor and their view carry on from one room to the next. Each page only
 * contributes its intro (`children`) and metadata.
 */
export function RoomsExperience({ children }: { children: ReactNode }) {
  const params = useParams<{ room?: string }>();
  const id = params.room && isRoomId(params.room) ? params.room : null;
  // Outside the chain (a 404 under /rooms/), the page is shown on its own.
  if (!id) return children;
  return <RoomsStage id={id}>{children}</RoomsStage>;
}

function RoomsStage({ id, children }: { id: RoomId; children: ReactNode }) {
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

  // Walking into a room records its gallery as visited (the Decision Chamber opens after all
  // six). After hydration only, so stored progress is never overwritten by the default state.
  const hydrated = useIsHydrated();
  const markRoomEntered = useVisitorStore((s) => s.markRoomEntered);
  useEffect(() => {
    if (hydrated && isGalleryRoom(id)) markRoomEntered(id);
  }, [hydrated, id, markRoomEntered]);

  // A new room: coming from a neighbour (through the doorway, a room link or the browser's
  // history), the visitor stands inside the doorway they came through; otherwise at the entrance.
  const [shownRoom, setShownRoom] = useState(id);
  if (shownRoom !== id) {
    setShownRoom(id);
    setDestination(arrivalFrom(shownRoom, id));
    setArrived(null);
  }

  const destinationKey = destination ? targetKey(destination) : null;
  const atDestination = !animated || arrived === destinationKey;
  const exhibit = destination?.kind === 'exhibit' ? exhibits.find((entry) => entry.id === destination.id) : undefined;
  const currentExhibit = atDestination ? exhibit : undefined;

  // An exhibit with a dialog (the chamber's book) opens it once on each arrival; walking away
  // closes it, and the exhibit prompt offers a button to open it again.
  const dialog = currentExhibit?.dialog;
  const dialogArrival = dialog ? destinationKey : null;
  const [dialogShownFor, setDialogShownFor] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  if (dialogArrival !== dialogShownFor) {
    setDialogShownFor(dialogArrival);
    setDialogOpen(dialogArrival !== null);
  }
  const closeDialog = useCallback(() => setDialogOpen(false), []);

  function describeLocation() {
    if (!destination) return 'At the entrance';
    switch (destination.kind) {
      case 'arrival':
        return `Arrived from ${ROOM_INFO[destination.id.split(':')[0] as RoomId].title}`;
      case 'door':
        return atDestination ? `Entering ${doors[destination.id].name}` : `Walking to ${doors[destination.id].name}`;
      case 'exhibit':
        if (exhibit) return atDestination ? `At ${exhibit.title}` : `Walking to ${exhibit.title}`;
        return atDestination ? 'Exploring the room' : 'Walking';
      case 'floor':
        return atDestination ? 'Exploring the room' : 'Walking';
    }
  }

  // Stable, so the scene's memoised rooms never re-render on a walk. Once the visitor has walked
  // through a doorway and the next page is on its way, further choices wait for it.
  const selected = useRef<string | null>(null);
  const leaving = useRef(false);
  useLayoutEffect(() => {
    selected.current = destinationKey;
  }, [destinationKey]);
  useLayoutEffect(() => {
    leaving.current = false;
  }, [id]);

  const select = useCallback((target: Target) => {
    const key = targetKey(target);
    if (leaving.current || selected.current === key) return;
    selected.current = key;
    setArrived(null);
    setDestination(target);
  }, []);

  // A room built around one exhibit (the chamber's book): once the visitor stands at the entrance
  // or just inside the doorway, they walk on to it by themselves. Waits for the scene to load, so
  // the walk is shown rather than skipped; without WebGL they arrive at once.
  const autoVisit = room.autoVisit;
  const entering = destination === null || (destination.kind === 'arrival' && atDestination);
  useEffect(() => {
    if (autoVisit && entering && sceneStatus !== 'loading') select({ kind: 'exhibit', id: autoVisit });
  }, [autoVisit, entering, sceneStatus, select]);

  const handleArrive = useCallback((key: string) => {
    setArrived(key);
    if (!key.startsWith('door:')) return;
    const doorway = key.slice(5) as Doorway;
    leaving.current = true;
    // Into a neighbouring room the scene carries on, so keep the scroll position; the entrance
    // and the Hall are other pages.
    if (neighbourRoom(id, doorway)) router.push(doors[doorway].href, { scroll: false });
    else router.push(doors[doorway].href);
  }, [doors, id, router]);

  // With the scene animating, a room link walks the visitor through the doorway before the page changes.
  function walkThroughDoor(event: MouseEvent<HTMLAnchorElement>, doorway: Doorway) {
    if (!animated || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    select({ kind: 'door', id: doorway });
  }

  const handleAvailabilityChange = useCallback((available: boolean) => {
    setSceneStatus(available ? 'ready' : 'unavailable');
  }, []);

  return (
    <main id="main" className={`surface-room ${styles.page}`} data-room={id}>
      {children}

      {/* On wide screens the stage and the HUD share one grid cell; on narrow ones the HUD follows the stage. */}
      <section id="walkthrough" className={styles.walkthrough} aria-label={`${info.title} room`}>
        <div className={styles.stage} data-testid="walkthrough-stage" data-view={sceneStatus === 'ready' ? view : undefined}>
          <div className={styles.canvas} aria-hidden="true">
            <WalkthroughScene
              roomId={id}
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
              {dialog && (
                <button type="button" className={buttonClasses('primary', 'mt-3')} onClick={() => setDialogOpen(true)}>
                  {dialog.openLabel}
                </button>
              )}
            </div>
          )}
          <div className={styles.dock}>
            <nav className={styles.rooms} aria-label="Rooms">
              {/* Default doorways: previous on the left wall, next on the right. */}
              <Link href={doors.previous.href} scroll={!neighbourRoom(id, 'previous')} className={styles.roomLink} onClick={(event) => walkThroughDoor(event, 'previous')}>
                <span className={styles.roomDirection}>Previous room</span>
                {doors.previous.name}
              </Link>
              <p className={styles.location} role="status">{describeLocation()}</p>
              <Link href={doors.next.href} scroll={!neighbourRoom(id, 'next')} className={`${styles.roomLink} ${styles.roomEnd}`} onClick={(event) => walkThroughDoor(event, 'next')}>
                <span className={styles.roomDirection}>Next room</span>
                {doors.next.name}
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

      {dialog && (
        <Dialog open={dialogOpen} onClose={closeDialog} title={dialog.title} size="wide">
          <button type="button" className="text-link mb-6 min-h-11 text-sm" onClick={closeDialog} data-autofocus>
            Close the book
          </button>
          <dialog.Content />
        </Dialog>
      )}
    </main>
  );
}
