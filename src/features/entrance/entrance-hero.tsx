'use client';

import dynamic from 'next/dynamic';
import { useCallback, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { FACADE, FRIEZE, Portico } from './portico';
import { FRIEZE_TEXT } from './frieze-text';
import styles from './entrance.module.css';

// The scene is client-only and loads after the page: the heading and the visit panel never wait.
const EntranceScene = dynamic(() => import('./entrance-scene'), { ssr: false });

export const SCENE_DESCRIPTION =
  'The museum at night: a temple front of six columns, one for each gallery, its doorway lit, ' +
  'beneath a colossal bronze Zeus raising a glowing thunderbolt.';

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

/** The entrance hero: the museum seen from the plaza, with the inscription over the night. */
export function EntranceHero() {
  const reducedMotion = useReducedMotion() === true;
  const [status, setStatus] = useState<SceneStatus>('loading');
  const handleAvailabilityChange = useCallback((available: boolean) => {
    setStatus(available ? 'ready' : 'unavailable');
  }, []);

  return (
    <header className={`night-sky ${styles.hero}`}>
      <div className={styles.stage} role="img" aria-label={SCENE_DESCRIPTION} data-testid="entrance-stage" data-status={status}>
        {status === 'unavailable' ? (
          <DrawnFacade />
        ) : (
          <div className={styles.canvas} aria-hidden="true">
            <EntranceScene reducedMotion={reducedMotion} onAvailabilityChange={handleAvailabilityChange} />
          </div>
        )}
      </div>
      <div className={styles.scrim} aria-hidden="true" />
      <div className={styles.title}>
        <h1 className={`inscription floodlight ${styles.heading}`}>MUSEUM 2046</h1>
        <p className={styles.tagline}>Twenty years back, twenty years ahead.</p>
      </div>
    </header>
  );
}
