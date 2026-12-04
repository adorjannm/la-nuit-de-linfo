'use client';

import '@fontsource-variable/bricolage-grotesque';
import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { ROOM_IDS, type RoomId, type TopicId } from '../contracts';
import { MUSEUM, TOPICS } from '../content';
import { ROOM_LAYOUTS, getWaypoint, isRoomReachable, isTopicRoom } from '../layout';
import { useTourStore } from '../state/tour-store';
import { ROOM_THEMES } from '../theme';
import { AuditOverlay } from './audit-overlay';
import { DeviceOverlay } from './device-overlay';
import styles from './hud.module.css';
import { placeInfo, roomMotto, roomName } from './names';
import {
  CompareOverlay,
  DecisionOverlay,
  FarewellOverlay,
  IntroOverlay,
  MapOverlay,
  ReviewOverlay,
  SettingsOverlay,
} from './overlays';

const MENU_LINKS = [
  { href: '/credits/', label: 'Credits' },
  { href: '/sources/', label: 'Sources' },
  { href: '/privacy/', label: 'Privacy' },
  { href: '/challenges/', label: 'Challenges' },
] as const;

/** Opens the overlay that belongs to the place the visitor has just reached. */
function useArrivalOverlays(): void {
  useEffect(
    () =>
      useTourStore.subscribe((state, previous) => {
        if (!state.started || state.travel !== null) return;
        if (state.location === previous.location && previous.travel === null && previous.started) return;
        const { room, waypoint } = state.location;
        if (isTopicRoom(room) && waypoint === 'gate' && state.deletions[room] === undefined) state.openOverlay('decision');
        else if (room === 'entrance' && waypoint === 'hologram') state.openOverlay('intro');
        else if (room === 'hall' && waypoint === 'core') state.openOverlay('compare', null);
        else if (room === 'hall' && waypoint === 'audit') state.openOverlay('audit');
        else if (room === 'hall' && waypoint.startsWith('stele-')) {
          const topic = waypoint.slice(6) as RoomId;
          if (isTopicRoom(topic)) state.openOverlay('compare', topic);
        } else if (room === 'shop' && waypoint === 'guestbook') state.openOverlay('review');
      }),
    [],
  );
}

/** The room whose intro is on show: about six seconds after walking in, or until the visitor's first move. */
function useRoomIntro(): TopicId | null {
  const [intro, setIntro] = useState<TopicId | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useTourStore.subscribe((state, previous) => {
      const room = state.location.room;
      if (room === previous.location.room) {
        const moved = (state.travel !== null && previous.travel === null) || state.teleports !== previous.teleports;
        if (moved) {
          clearTimeout(timer);
          setIntro(null);
        }
        return;
      }
      clearTimeout(timer);
      if (isTopicRoom(room) && state.started) {
        setIntro(room);
        timer = setTimeout(() => setIntro(null), 6000);
      } else setIntro(null);
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);
  return intro;
}

function TopBar({ room }: { room: RoomId }) {
  const deletions = useTourStore((state) => state.deletions);
  const openOverlay = useTourStore((state) => state.openOverlay);
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState(false);
  const open = (overlay: 'map' | 'intro' | 'settings') => {
    setSheet(false);
    setMenu(false);
    openOverlay(overlay);
  };
  const currentIndex = ROOM_IDS.indexOf(room);
  return (
    <header className={styles.topBar}>
      <div className={styles.roomTitle}>
        <p className={styles.kicker}>
          Room {currentIndex + 1} of {ROOM_IDS.length}
        </p>
        <h1>{roomName(room)}</h1>
        <p className={styles.motto}>{roomMotto(room)}</p>
      </div>
      <ol className={styles.progress} aria-label="Progress through the ten rooms">
        {ROOM_IDS.map((id) => {
          const state =
            id === room ? 'current' : !isRoomReachable(id, deletions) ? 'locked' : isTopicRoom(id) && deletions[id] ? 'decided' : 'open';
          return (
            <li key={id} data-state={state} style={{ '--step': ROOM_THEMES[id].accent } as CSSProperties}>
              <span className={styles.srOnly}>
                {roomName(id)}: {state}
              </span>
            </li>
          );
        })}
      </ol>
      <nav
        className={styles.tools}
        aria-label="Visit tools"
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !(menu || sheet)) return;
          setMenu(false);
          setSheet(false);
        }}
      >
        <button
          type="button"
          className={`${styles.ghost} ${styles.menuButton}`}
          data-testid="hud-menu"
          aria-expanded={sheet}
          onClick={() => setSheet(!sheet)}
        >
          Menu
        </button>
        <div className={styles.toolItems} data-open={sheet}>
        <button type="button" className={styles.ghost} onClick={() => open('map')}>
          Map
        </button>
        <button type="button" className={styles.ghost} onClick={() => open('intro')}>
          Help
        </button>
        <button type="button" className={styles.ghost} onClick={() => open('settings')}>
          Settings
        </button>
        <div className={styles.menuWrap}>
          <button type="button" className={styles.ghost} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            More
          </button>
          {(menu || sheet) && (
            <ul className={styles.menu}>
              {MENU_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        </div>
      </nav>
    </header>
  );
}

const WIDE = '(min-width: 760px)';
function subscribeWide(onChange: () => void): () => void {
  const query = window.matchMedia(WIDE);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function Places({ room }: { room: RoomId }) {
  const deletions = useTourStore((state) => state.deletions);
  const location = useTourStore((state) => state.location);
  const travel = useTourStore((state) => state.travel);
  const requestMove = useTourStore((state) => state.requestMove);
  const openOverlay = useTourStore((state) => state.openOverlay);
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
  const [toggled, setOpen] = useState<boolean | null>(null);
  const open = toggled ?? wide;
  const here = travel ?? location;
  return (
    <nav className={styles.places} aria-label="Places in this room">
      <button type="button" className={styles.placesToggle} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>Places</span>
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <ul className={styles.placesList} data-testid="places-list">
          {ROOM_LAYOUTS[room].waypoints
            .filter((waypoint) => !waypoint.hidden)
            .map((waypoint) => {
              const info = placeInfo(room, waypoint, deletions);
              const current = here.room === room && here.waypoint === waypoint.id;
              return (
                <li key={waypoint.id}>
                  <button
                    type="button"
                    className={styles.place}
                    data-testid={`place-${waypoint.id}`}
                    data-kind={waypoint.kind}
                    aria-current={current ? 'location' : undefined}
                    aria-disabled={info.sealed ? true : undefined}
                    onClick={() => {
                      if (info.sealed) return;
                      requestMove({ room, waypoint: waypoint.id });
                      // On a phone the open list covers the panel of the place just chosen: fold it.
                      if (!wide) setOpen(false);
                    }}
                  >
                    <span>{info.name}</span>
                    {info.sealed && <small>{info.sealed}</small>}
                  </button>
                </li>
              );
            })}
          {room === 'planet' && (
            <li>
              <button type="button" className={styles.place} data-testid="place-device" data-kind="device" onClick={() => openOverlay('device')}>
                <span>GAIA-46 sensor (connected device)</span>
              </button>
            </li>
          )}
        </ul>
      )}
    </nav>
  );
}

function ExhibitPanel({ topicId, slot }: { topicId: TopicId; slot: number }) {
  const erasedId = useTourStore((state) => state.deletions[topicId]);
  const requestMove = useTourStore((state) => state.requestMove);
  const item = TOPICS[topicId].items[slot];
  if (!item) return null;
  const erased = erasedId === item.id;
  return (
    <article className={styles.sidePanel} data-testid="exhibit-panel" aria-labelledby="tour-exhibit-title">
      <p className={styles.kicker}>
        {item.era === 'past' ? 'Past · 2006–2015' : 'Present · 2016–2026'} · exhibit {slot + 1} of 4
      </p>
      <p className={styles.bigYear}>{item.yearLabel}</p>
      <h2 id="tour-exhibit-title" className={erased ? styles.struck : undefined}>
        {item.title}
      </h2>
      {erased && <p className={styles.erasedNote}>You erased this from history. Only its trace is left on the plinth.</p>}
      <p className={styles.lead}>{item.tagline}</p>
      <p>{item.story}</p>
      <dl className={styles.facts}>
        {item.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.source}>Source: {item.sourceNote}</p>
      <p className={styles.srOnly}>On the plinth: {item.art.alt}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.ghost} disabled={slot === 0} onClick={() => requestMove({ room: topicId, waypoint: `item-${slot - 1}` })}>
          Previous
        </button>
        <button type="button" className={styles.ghost} disabled={slot === 3} onClick={() => requestMove({ room: topicId, waypoint: `item-${slot + 1}` })}>
          Next
        </button>
        <button type="button" className={styles.primary} onClick={() => requestMove({ room: topicId, waypoint: 'gate' })}>
          Go to the gate
        </button>
      </div>
    </article>
  );
}

function GatePanel({ topicId }: { topicId: TopicId }) {
  const decided = useTourStore((state) => state.deletions[topicId] !== undefined);
  const openOverlay = useTourStore((state) => state.openOverlay);
  return (
    <section className={styles.sidePanel} aria-label="The gate">
      <p className={styles.kicker}>{TOPICS[topicId].name} · the gate</p>
      <h2>{decided ? 'The gate is open' : 'The gate is sealed'}</h2>
      <p>{decided ? 'Your decision stands for this visit.' : TOPICS[topicId].dilemma}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => openOverlay('decision')}>
          {decided ? 'See your decision' : 'Make the decision'}
        </button>
      </div>
    </section>
  );
}

function ShelfPanel() {
  return (
    <section className={styles.sidePanel} aria-labelledby="tour-shelf-title">
      <p className={styles.kicker}>{MUSEUM.shop.title}</p>
      <h2 id="tour-shelf-title">Souvenirs from your 2046</h2>
      <p>{MUSEUM.shop.intro}</p>
      <ul className={styles.list}>
        {MUSEUM.shop.souvenirs.map((souvenir) => (
          <li key={souvenir.id}>
            <strong>{souvenir.name}.</strong> {souvenir.note}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TourHud() {
  const started = useTourStore((state) => state.started);
  const location = useTourStore((state) => state.location);
  const travel = useTourStore((state) => state.travel);
  const overlay = useTourStore((state) => state.overlay);
  const deletions = useTourStore((state) => state.deletions);
  const sceneStatus = useTourStore((state) => state.sceneStatus);
  const motion = useTourStore((state) => state.settings.motion);
  const start = useTourStore((state) => state.start);
  const openOverlay = useTourStore((state) => state.openOverlay);
  useArrivalOverlays();
  const intro = useRoomIntro();

  const room = (travel ?? location).room;
  const rootStyle = { '--tour-accent': ROOM_THEMES[room].accent } as CSSProperties;
  const status = (
    <>
      {sceneStatus === 'loading' && (
        <div className={styles.veil} role="status">
          <span>Lighting the galleries…</span>
        </div>
      )}
      {sceneStatus === 'unavailable' && started && (
        <p className={styles.notice} role="status">
          3D is not available on this device. The whole visit works from the Places list.
        </p>
      )}
    </>
  );

  if (!started) {
    return (
      <div className={styles.hud} style={rootStyle} data-motion={motion} data-testid="tour-hud">
        {status}
        <main className={styles.title}>
          <p className={styles.kicker}>A museum you walk through · 2006 → 2026 → 2046</p>
          <h1 className={styles.titleName}>{MUSEUM.name}</h1>
          <p className={styles.lead}>{MUSEUM.tagline}</p>
          <p className={styles.dim}>
            Seven rooms, four real achievements in each. Every gate asks you to erase one. Then see the 2046 you made.
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} data-testid="enter-museum" onClick={start}>
              Enter the museum
            </button>
            <button type="button" className={styles.ghost} data-testid="how-it-works" onClick={() => openOverlay('intro')}>
              How it works
            </button>
          </div>
          <p className={styles.dim}>Mouse, touch or keyboard. About ten minutes. Sound is optional.</p>
          {sceneStatus === 'unavailable' && (
            <p className={styles.dim}>3D is not available on this device. The whole visit works from the Places list.</p>
          )}
        </main>
        {overlay === 'intro' && <IntroOverlay />}
      </div>
    );
  }

  const standing = travel === null ? getWaypoint(location.room, location.waypoint) : undefined;
  const topicRoom = isTopicRoom(room) ? room : null;
  const destination = travel ? getWaypoint(travel.room, travel.waypoint) : undefined;
  const panel =
    standing !== undefined &&
    ((topicRoom !== null && (standing.kind === 'exhibit' || standing.id === 'gate')) || (room === 'shop' && standing.id === 'shelf'));
  const announcement = travel
    ? `Walking to ${destination ? placeInfo(travel.room, destination, deletions).name : roomName(travel.room)}`
    : `Arrived at ${standing ? placeInfo(location.room, standing, deletions).name : roomName(location.room)}, ${roomName(location.room)}`;

  return (
    <div className={styles.hud} style={rootStyle} data-motion={motion} data-testid="tour-hud">
      {status}
      <TopBar room={room} />
      <p className={styles.announce} aria-live="polite">
        {announcement}
      </p>
      <Places room={room} />

      {overlay === null && standing && topicRoom && standing.kind === 'exhibit' && standing.slot !== undefined && (
        <ExhibitPanel key={`${topicRoom}-${standing.slot}`} topicId={topicRoom} slot={standing.slot} />
      )}
      {overlay === null && standing && topicRoom && standing.id === 'gate' && <GatePanel topicId={topicRoom} />}
      {overlay === null && standing && room === 'shop' && standing.id === 'shelf' && <ShelfPanel />}

      {intro && intro === room && overlay === null && !panel && (
        <p className={styles.toast} role="status">
          <strong>{TOPICS[intro].name}.</strong> {TOPICS[intro].intro}
        </p>
      )}

      {overlay === 'intro' && <IntroOverlay />}
      {overlay === 'decision' && topicRoom && <DecisionOverlay key={topicRoom} topicId={topicRoom} />}
      {overlay === 'compare' && <CompareOverlay />}
      {overlay === 'audit' && <AuditOverlay />}
      {overlay === 'device' && <DeviceOverlay />}
      {overlay === 'review' && <ReviewOverlay />}
      {overlay === 'farewell' && <FarewellOverlay />}
      {overlay === 'map' && <MapOverlay />}
      {overlay === 'settings' && <SettingsOverlay />}
    </div>
  );
}
