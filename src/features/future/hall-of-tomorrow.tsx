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
import { getFutureKey, getVisitorFuture } from '@/domain/timeline';
import { DEMO_TIMELINE_IDS, TIMELINES, USES_DEMO_TIMELINES } from '@/features/decision/timeline-registry';
import { useIsHydrated } from '@/state/hydration';
import {
  selectErasures,
  selectErasuresConfirmed,
  selectGalleries,
  useVisitorStore,
} from '@/state/visitor-store';
import { galleryTitle } from './gallery-registry';
import { HallLocked } from './hall-locked';

export const SCENARIO_LABEL = 'Possible 2046 scenario — not a prediction';

export function HallLoading() {
  return (
    <p role="status" className="py-24 text-center font-serif text-xl text-ink-soft">
      Opening the archive…
    </p>
  );
}

export function DemoContentNotice() {
  if (!USES_DEMO_TIMELINES) return null;
  return (
    <p className="mx-auto mb-8 max-w-2xl rounded border border-dashed border-brass px-4 py-2 text-center text-sm">
      Demo content: the timelines of {DEMO_TIMELINE_IDS.map(galleryTitle).join(', ')} are
      placeholders until their items are published.
    </p>
  );
}

function ScenarioLabel() {
  return <p className="signage text-xs text-ink-soft">{SCENARIO_LABEL}</p>;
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

export function HallOfTomorrow() {
  const { hydrated, galleries, erasures, open, future } = useHallState();
  const [revealed, setRevealed] = useState(false);
  const originalHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (revealed) originalHeading.current?.focus();
  }, [revealed]);

  if (!hydrated) return <HallLoading />;
  if (!open || !future) return <HallLocked galleries={galleries} />;

  const key = getFutureKey(erasures, TIMELINES);

  return (
    <div className="hall-open">
      <DemoContentNotice />
      <header className="text-center">
        <h1 className="font-serif text-5xl sm:text-7xl">The Hall of Tomorrow</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-soft">
          You erased six moments from history. This is the 2046 that grew without them. None of
          it is a prediction: it is one future among {FUTURE_COMBINATIONS.toLocaleString('en')}.
        </p>
        {key !== null ? (
          <p className="signage mt-3 text-sm text-ink-soft lining-nums">
            Timeline no. {key + 1} of {FUTURE_COMBINATIONS.toLocaleString('en')}
          </p>
        ) : null}
      </header>

      <section aria-labelledby="your-2046-heading" className="mt-14">
        <h2 id="your-2046-heading" className="text-center font-serif text-3xl">
          Your 2046
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {future.map((entry) => (
            <li
              key={entry.galleryId}
              className="grid content-start gap-3 rounded-[2px] border border-rule bg-surface-raised p-6"
            >
              <h3 className="font-serif text-2xl">{galleryTitle(entry.galleryId)}</h3>
              <p className="text-sm">
                <span className="font-medium">Erased: </span>
                <span className="line-through">{entry.erased.title}</span> ({entry.erased.yearLabel})
              </p>
              <ScenarioLabel />
              <p className="leading-relaxed">{entry.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="original-2046-heading" className="mt-16 text-center">
        {revealed ? (
          <>
            <h2
              id="original-2046-heading"
              ref={originalHeading}
              tabIndex={-1}
              className="font-serif text-3xl"
            >
              AURA’s original 2046
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-ink-soft">
              The timeline AURA comes from, where nothing was erased. Compare it with yours, gallery
              by gallery.
            </p>
            <ul className="mt-8 grid gap-6 text-left lg:grid-cols-2">
              {future.map((entry) => (
                <li key={entry.galleryId} className="rounded-[2px] border border-rule bg-surface-raised p-6">
                  <h3 className="font-serif text-2xl">{galleryTitle(entry.galleryId)}</h3>
                  <dl className="mt-3 grid gap-3 leading-relaxed">
                    <div>
                      <dt className="signage text-xs text-ink-soft">AURA’s original 2046</dt>
                      <dd>{entry.original}</dd>
                    </div>
                    <div>
                      <dt className="signage text-xs text-ink-soft">Your 2046</dt>
                      <dd>{entry.description}</dd>
                    </div>
                    <div>
                      <dt className="signage text-xs text-ink-soft">What made the difference</dt>
                      <dd>
                        Without {entry.erased.title} ({entry.erased.yearLabel})
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink-soft">{SCENARIO_LABEL}</p>
          </>
        ) : (
          <>
            <h2 id="original-2046-heading" className="font-serif text-3xl">
              AURA’s memory
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-ink-soft">
              AURA’s own 2046 has stayed hidden until now. Restore it to compare the two futures.
            </p>
            <Button className="mt-6" onClick={() => setRevealed(true)}>
              Reveal AURA’s original 2046
            </Button>
          </>
        )}
      </section>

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
        <Link href={ROUTES.museum} className="text-link">
          Back to the atrium
        </Link>
      </nav>
    </div>
  );
}
