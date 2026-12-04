'use client';

/**
 * Hall of Tomorrow (`/future`, docs/decision-chamber.md). Gate order: neutral loading until
 * hydrated → sealed unless six valid erasures are confirmed → the visitor's 2046, then AURA's
 * original 2046 on request, then a gallery-by-gallery comparison. Futures are derived on every
 * render from stored inputs, never persisted. The reveal is ephemeral by design.
 */
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, buttonClasses } from '@/components/ui/button';
import { canEnterHall } from '@/domain/completion';
import { FUTURE_COMBINATIONS, ROUTES } from '@/domain/constants';
import { getFutureKey, getVisitorFuture, type GalleryFuture } from '@/domain/timeline';
import { TIMELINES } from '@/features/decision/timeline-registry';
import { useIsHydrated } from '@/state/hydration';
import {
  selectErasures,
  selectErasuresConfirmed,
  selectGalleries,
  useVisitorStore,
} from '@/state/visitor-store';
import { galleryTitle } from './gallery-registry';
import { HallLocked } from './hall-locked';
import styles from './hall-of-tomorrow.module.css';

export const SCENARIO_LABEL = 'Possible 2046 scenario — not a prediction';

export function HallLoading() {
  return (
    <p role="status" className="py-24 text-center font-serif text-xl text-ink-soft">
      Opening the archive…
    </p>
  );
}

/** Reads the decision inputs once for the Hall and the letter. */
export function useHallState() {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const erasures = useVisitorStore(selectErasures);
  const erasuresConfirmed = useVisitorStore(selectErasuresConfirmed);
  const open = canEnterHall({ galleries, erasures, erasuresConfirmed }, TIMELINES);
  const future = useMemo(() => (open ? getVisitorFuture(erasures, TIMELINES) : null), [open, erasures]);
  return { hydrated, galleries, erasures, open, future };
}

function HallTimelines({
  future,
  timelineNumber,
}: {
  future: readonly GalleryFuture[];
  timelineNumber: number;
}) {
  const [revealed, setRevealed] = useState(false);
  const originalHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (revealed) originalHeading.current?.focus();
  }, [revealed]);

  return (
    <section aria-label="2046 timelines" className={styles.exhibit}>
      <div className={styles.pair}>
        <div className={`${styles.timeline} ${styles.visitor}`}>
          <h2 className="font-serif text-3xl">Your 2046</h2>
          <p className="mt-3 lining-nums">
            Timeline no. {timelineNumber.toLocaleString('en')} of{' '}
            {FUTURE_COMBINATIONS.toLocaleString('en')}
          </p>
          <details className="mt-4">
            <summary className="w-fit cursor-pointer py-2 font-medium underline underline-offset-4">
              How this timeline is assembled
            </summary>
            <p className="mt-2">
              Each erasure selects one of four written outcomes for its gallery. Those six outcomes
              form your 2046. The same six choices always give the same timeline.
            </p>
          </details>
        </div>
        <div className={`${styles.timeline} ${styles.original}`}>
          <h2
            ref={originalHeading}
            tabIndex={revealed ? -1 : undefined}
            className="font-serif text-3xl"
          >
            AURA’s original 2046
          </h2>
          {revealed ? (
            <p className="mt-3">The future AURA remembers, where every achievement stayed in history.</p>
          ) : (
            <>
              <p className="mt-3">AURA has kept her own future sealed in the archive.</p>
              <Button className="mt-5" onClick={() => setRevealed(true)}>
                Reveal AURA’s original 2046
              </Button>
            </>
          )}
        </div>
      </div>

      <h2 id="gallery-outcomes" className="sr-only">Gallery outcomes</h2>
      <ul aria-labelledby="gallery-outcomes" className={styles.galleries}>
        {future.map((entry) => (
          <li key={entry.galleryId} className={styles.gallery}>
            <header className={styles.galleryHeading}>
              <h3 className="font-serif text-2xl">{galleryTitle(entry.galleryId)}</h3>
              <p className="text-sm">
                <span className="font-semibold">Erased: </span>
                {entry.erased.title} ({entry.erased.yearLabel})
              </p>
              <p className="text-xs text-ink-soft">{SCENARIO_LABEL}</p>
            </header>
            <dl className={styles.pair}>
              <div className={`${styles.passage} ${styles.visitor}`}>
                <dt>Your 2046</dt>
                <dd>{entry.description}</dd>
              </div>
              {revealed ? (
                <div className={`${styles.passage} ${styles.original}`}>
                  <dt>AURA’s original 2046</dt>
                  <dd>{entry.original}</dd>
                </div>
              ) : null}
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HallOfTomorrow() {
  const { hydrated, galleries, erasures, open, future } = useHallState();

  if (!hydrated) return <HallLoading />;
  if (!open || !future) return <HallLocked galleries={galleries} />;

  const timelineKey = getFutureKey(erasures, TIMELINES);
  if (timelineKey === null) return <HallLocked galleries={galleries} />;

  return (
    <div className="hall-open">
      <header className="text-center">
        <h1 className="font-serif text-5xl sm:text-7xl">The Hall of Tomorrow</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-soft">
          Six choices changed the course of history. See the 2046 that followed and compare it with
          the future AURA came from.
        </p>
      </header>

      <HallTimelines key={timelineKey} future={future} timelineNumber={timelineKey + 1} />

      <nav
        aria-label="Hall of Tomorrow"
        className="mt-16 flex flex-col items-center justify-center gap-4 sm:flex-row"
      >
        <Link href={ROUTES.letter} className={buttonClasses('primary')}>
          Read your letter from 2046
        </Link>
        <Link href={ROUTES.council} className={buttonClasses('secondary')}>
          Change your erasures in the Decision Chamber
        </Link>
        <Link href={ROUTES.entrance} className="text-link">
          Back to the entrance
        </Link>
      </nav>
    </div>
  );
}
