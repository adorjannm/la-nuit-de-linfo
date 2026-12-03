'use client';

/**
 * Letter from 2046 (`/future/letter`). Same gate as the Hall: neutral loading until hydrated,
 * sealed unless all six galleries are complete. The letter is rebuilt from stored inputs on
 * every render; printing uses the browser's own print / "Save as PDF" dialog.
 */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { canEnterFuture } from '@/domain/completion';
import { ROUTES } from '@/domain/constants';
import { getAllOutcomes } from '@/domain/decisions';
import { buildLetter } from '@/domain/letter';
import { useIsHydrated } from '@/state/hydration';
import { selectGalleries, useVisitorStore } from '@/state/visitor-store';
import { galleryTitle, HALL_GALLERIES, strategyLabel } from './gallery-registry';
import { DemoContentNotice, HallLoading } from './hall-of-tomorrow';
import { HallLocked } from './hall-locked';

function ResetVisit() {
  const [confirming, setConfirming] = useState(false);
  const resetVisit = useVisitorStore((s) => s.resetVisit);
  const router = useRouter();

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="underline underline-offset-4"
      >
        Start a new visit
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-labelledby="reset-warning"
      className="w-full max-w-md rounded-[2px] border border-rule bg-surface-raised p-4 text-center"
    >
      <p id="reset-warning">
        This clears your choices, credits and progress on this device. Your display preferences
        are kept. This cannot be undone.
      </p>
      <div className="mt-3 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            resetVisit();
            router.push(ROUTES.entrance);
          }}
          className="inline-flex min-h-11 items-center rounded-[2px] bg-charcoal px-4 text-sm font-medium text-ivory hover:bg-forest-deep"
        >
          Yes, clear my visit
        </button>
        <button
          type="button"
          autoFocus
          onClick={() => setConfirming(false)}
          className="inline-flex min-h-11 items-center rounded-[2px] border border-charcoal px-4 text-sm font-medium hover:bg-limestone"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export function LetterFrom2046() {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const outcomes = useMemo(() => getAllOutcomes({ galleries }, HALL_GALLERIES), [galleries]);
  const letter = useMemo(() => buildLetter(outcomes), [outcomes]);

  if (!hydrated) return <HallLoading />;
  if (!canEnterFuture({ galleries })) {
    return <HallLocked galleries={galleries} title="Your letter from 2046 is sealed" />;
  }

  return (
    <div>
      <div className="print:hidden">
        <DemoContentNotice />
      </div>

      <article
        aria-labelledby="letter-title"
        className="mx-auto max-w-2xl border border-brass/50 bg-[#fffdf8] px-8 py-12 shadow-md sm:px-14 print:max-w-none print:border-0 print:bg-white print:px-0 print:py-0 print:shadow-none"
      >
        <header className="border-b border-brass/40 pb-6 text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-brass">Archive of 2046</p>
          <h1 id="letter-title" className="mt-2 font-serif text-4xl">
            A letter from 2046
          </h1>
        </header>

        <div className="mt-8 space-y-5 font-serif text-lg leading-relaxed">
          <p>{letter.salutation}</p>
          {letter.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={
                index === letter.paragraphs.length - 1 ? 'text-base italic text-charcoal/70' : ''
              }
            >
              {paragraph}
            </p>
          ))}
          <p className="pt-4 text-right">{letter.closing}</p>
        </div>

        <footer className="mt-10 break-inside-avoid border-t border-brass/40 pt-4 text-sm">
          <p className="font-semibold uppercase tracking-widest text-brass">P.S. Your paths</p>
          <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2 print:grid-cols-2">
            {outcomes.map((outcome) => (
              <li key={outcome.galleryId}>
                <span className="font-serif">{galleryTitle(outcome.galleryId)}</span>
                {' — '}
                {strategyLabel(outcome.galleryId, outcome.scenario.strategyId)} (
                {outcome.investment} credits)
              </li>
            ))}
          </ul>
        </footer>
      </article>

      <nav
        aria-label="Letter"
        className="mt-10 flex flex-col items-center gap-4 print:hidden"
      >
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={() => window.print()}
            className={buttonClasses('primary')}
          >
            Print or save as PDF
          </button>
          <Link
            href={ROUTES.council}
            className={buttonClasses('secondary')}
          >
            Try another future in the Council
          </Link>
          <Link href={ROUTES.future} className="underline underline-offset-4">
            Back to the Hall
          </Link>
        </div>
        <ResetVisit />
      </nav>
    </div>
  );
}
