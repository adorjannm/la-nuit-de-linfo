'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState, type CSSProperties, type MouseEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import { FIRST_ROOM_HREF } from '@/features/walkthrough/rooms/chain';
import { ENTER_MS } from './entrance-motion';
import { FACADE, FRIEZE, Portico } from './portico';
import { FRIEZE_TEXT } from './frieze-text';
import styles from './entrance.module.css';

// The scene is client-only and loads after the page: the heading and the way in never wait.
const EntranceScene = dynamic(() => import('./entrance-scene'), { ssr: false });

export const SCENE_DESCRIPTION =
  'The museum at night: a temple front of six columns, one for each gallery, its doorway lit, ' +
  'beneath a colossal bronze Zeus raising a glowing thunderbolt. A visitor waits on the plaza, ' +
  'facing the open door.';

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

/** The drawn facade, for browsers without WebGL. */
function DrawnFacade() {
  return (
    <div
      className={`@container ${styles.facade}`}
      style={{
        width: `max(36rem, min(100%, 78rem, calc(56svh * ${FACADE.width / FACADE.height})))`,
        aspectRatio: `${FACADE.width} / ${FACADE.height}`,
      }}
    >
      <Portico className="absolute inset-0 h-full w-full" />
      <div
        className="absolute flex items-center justify-center"
        style={{
          left: pct(FRIEZE.x, FACADE.width),
          width: pct(FRIEZE.w, FACADE.width),
          top: pct(FRIEZE.y, FACADE.height),
          height: pct(FRIEZE.h, FACADE.height),
        }}
      >
        <span className="inscription carved floodlight text-[3.2cqi]">{FRIEZE_TEXT}</span>
      </div>
    </div>
  );
}

type SceneStatus = 'loading' | 'ready' | 'unavailable';

/**
 * The entrance: the museum seen from the plaza, the visitor waiting in front of it. Clicking the
 * doorway, or the "Enter the museum" link, walks the visitor in, then the first room opens.
 * Without WebGL, or under reduced motion, the link goes straight to the first room.
 */
export function EntranceHero() {
  const router = useRouter();
  const reducedMotion = useReducedMotion() === true;
  const [status, setStatus] = useState<SceneStatus>('loading');
  const [entering, setEntering] = useState(false);
  const animated = status === 'ready' && !reducedMotion;
  const handleAvailabilityChange = useCallback((available: boolean) => {
    setStatus(available ? 'ready' : 'unavailable');
  }, []);

  const enter = useCallback(() => {
    if (animated) setEntering(true);
    else router.push(FIRST_ROOM_HREF);
  }, [animated, router]);
  const handleEntered = useCallback(() => router.push(FIRST_ROOM_HREF), [router]);

  // A plain click on the link walks the visitor in first; modified clicks keep the link's own behaviour.
  function walkIn(event: MouseEvent<HTMLAnchorElement>) {
    if (!animated || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    setEntering(true);
  }

  return (
    <header
      className={`night-sky ${styles.hero}`}
      data-entering={entering || undefined}
      style={{ '--enter-ms': `${ENTER_MS}ms` } as CSSProperties}
    >
      <div className={styles.stage} role="img" aria-label={SCENE_DESCRIPTION} data-testid="entrance-stage" data-status={status}>
        {status === 'unavailable' ? (
          <DrawnFacade />
        ) : (
          <div className={styles.canvas} aria-hidden="true">
            <EntranceScene
              reducedMotion={reducedMotion}
              entering={entering}
              onEnterRequest={enter}
              onEntered={handleEntered}
              onAvailabilityChange={handleAvailabilityChange}
            />
          </div>
        )}
      </div>
      <div className={styles.scrim} aria-hidden="true" />
      <div className={styles.title}>
        <h1 className={`inscription floodlight ${styles.heading}`}>MUSEUM 2046</h1>
        <p className={styles.tagline}>Twenty years back, twenty years ahead.</p>
        <Link href={FIRST_ROOM_HREF} className={styles.enter} onClick={walkIn} aria-disabled={entering || undefined}>
          Enter the museum
        </Link>
        <p className="sr-only" role="status">{entering ? 'Walking into the museum…' : ''}</p>
      </div>
      {/* The doorway's light closes over the view as the visitor steps through. */}
      <div className={styles.threshold} aria-hidden="true" />
    </header>
  );
}
