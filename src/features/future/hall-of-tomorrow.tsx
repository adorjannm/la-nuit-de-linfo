'use client';

/**
 * Hall of Tomorrow (`/future`). Gate order: neutral loading until hydrated → sealed unless all
 * six galleries are complete → personalized exhibition. Outcomes are derived on every render
 * from stored inputs, so revisions made elsewhere show up immediately.
 */
import Link from 'next/link';
import { useMemo } from 'react';
import { canEnterFuture } from '@/domain/completion';
import { GALLERY_IDS, ROUTES } from '@/domain/constants';
import { getAllOutcomes, getSpent } from '@/domain/decisions';
import { useIsHydrated } from '@/state/hydration';
import { selectGalleries, useVisitorStore } from '@/state/visitor-store';
import { CivilizationChart } from './civilization-chart';
import { ChoicesSummary } from './choices-summary';
import { FutureArtifact } from './future-artifact';
import { DEMO_GALLERY_IDS, galleryTitle, HALL_GALLERIES, USES_DEMO_CONTENT } from './gallery-registry';
import { HallLocked } from './hall-locked';

export function HallLoading() {
  return (
    <p role="status" className="py-24 text-center font-serif text-xl text-charcoal/60">
      Opening the archive…
    </p>
  );
}

export function DemoContentNotice() {
  if (!USES_DEMO_CONTENT) return null;
  return (
    <p className="mx-auto mb-8 max-w-2xl rounded border border-dashed border-brass px-4 py-2 text-center text-sm">
      Demo content: texts for {DEMO_GALLERY_IDS.map(galleryTitle).join(', ')} are placeholders
      until their exhibits are published.
    </p>
  );
}

export function HallOfTomorrow() {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const outcomes = useMemo(() => getAllOutcomes({ galleries }, HALL_GALLERIES), [galleries]);

  if (!hydrated) return <HallLoading />;
  if (!canEnterFuture({ galleries })) return <HallLocked galleries={galleries} />;

  const spent = getSpent({ galleries });

  return (
    <div>
      <DemoContentNotice />
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-brass">MUSEUM 2046</p>
        <h1 className="mt-2 font-serif text-5xl sm:text-6xl">The Hall of Tomorrow</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-charcoal/80">
          Six artifacts from a possible 2046, shaped by the paths you chose and the credits you
          invested. None of this is a prediction: it is one future among many.
        </p>
      </header>

      <section aria-labelledby="civ-heading" className="mt-12">
        <h2 id="civ-heading" className="sr-only">
          Your world at a glance
        </h2>
        <CivilizationChart outcomes={outcomes} spent={spent} />
        <p className="mx-auto mt-4 max-w-md text-center text-sm text-charcoal/70">
          Inner ring: the path you chose. Outer rings: how strongly you invested in it.
        </p>
      </section>

      <section aria-labelledby="artifacts-heading" className="mt-16">
        <h2 id="artifacts-heading" className="text-center font-serif text-3xl">
          Your six future artifacts
        </h2>
        {outcomes.length < GALLERY_IDS.length ? (
          <p className="mt-2 text-center text-sm text-charcoal/70">
            Some gallery content is not published yet; its artifact will appear here once it is.
          </p>
        ) : null}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {outcomes.map((outcome) => (
            <FutureArtifact key={outcome.galleryId} outcome={outcome} />
          ))}
        </div>
      </section>

      <ChoicesSummary outcomes={outcomes} spent={spent} />

      <nav
        aria-label="Hall of Tomorrow"
        className="mt-16 flex flex-col items-center justify-center gap-4 sm:flex-row"
      >
        <Link
          href={ROUTES.letter}
          className="rounded-full bg-forest px-6 py-3 font-medium text-ivory hover:bg-charcoal"
        >
          Read your letter from 2046
        </Link>
        <Link
          href={ROUTES.council}
          className="rounded-full border border-forest px-6 py-3 font-medium text-forest hover:bg-forest hover:text-ivory"
        >
          Revise your choices in the Council
        </Link>
        <Link href={ROUTES.museum} className="underline underline-offset-4">
          Back to the atrium
        </Link>
      </nav>
    </div>
  );
}
