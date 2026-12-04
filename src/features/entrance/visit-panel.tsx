'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { getCompletedCount } from '@/domain/completion';
import { GALLERY_IDS, ROUTES } from '@/domain/constants';
import type { TourMode } from '@/domain/types';
import { useIsHydrated } from '@/state/hydration';
import { useVisitorStore } from '@/state/visitor-store';

const TOUR_CHOICES: readonly { tour: TourMode; label: string; description: string }[] = [
  {
    tour: 'guided',
    label: 'Take the guided tour',
    description: 'The atrium suggests a route through the six galleries, one room at a time.',
  },
  {
    tour: 'free',
    label: 'Explore freely',
    description: 'Pick any gallery from the atrium map, in whatever order you like.',
  },
];

/** Start a new visit (guided or free) or resume a stored one. */
export function VisitPanel() {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const started = useVisitorStore((s) => s.started);
  const tour = useVisitorStore((s) => s.tour);
  const completed = useVisitorStore(getCompletedCount);
  const startVisit = useVisitorStore((s) => s.startVisit);
  const resetVisit = useVisitorStore((s) => s.resetVisit);

  const [confirmOpen, setConfirmOpen] = useState(false);
  // After a reset the "Start a new visit" button is gone: move focus to the new choices.
  const focusChoicesOnMount = useRef(false);
  const choicesHeading = useCallback((heading: HTMLHeadingElement | null) => {
    if (heading && focusChoicesOnMount.current) {
      focusChoicesOnMount.current = false;
      heading.focus();
    }
  }, []);

  const begin = (choice: TourMode) => {
    startVisit(choice);
    router.push(ROUTES.museum);
  };

  if (!hydrated) {
    return (
      <div aria-busy="true" className="min-h-52 text-center">
        <p className="text-ink-soft">Opening the doors…</p>
      </div>
    );
  }

  if (started) {
    return (
      <section aria-labelledby="resume-heading" className="text-center">
        <h2 id="resume-heading" className="text-3xl">
          Welcome back
        </h2>
        <p className="mt-3 text-ink-soft">
          You have completed {completed} of {GALLERY_IDS.length} galleries on your{' '}
          {tour === 'guided' ? 'guided tour' : 'free visit'}. Your progress is saved in this
          browser.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href={ROUTES.museum}>Resume visit</ButtonLink>
          <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
            Start a new visit
          </Button>
        </div>
        <Dialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          title="Start a new visit?"
          description={
            <p>
              This clears your gallery progress, chosen strategies and credit allocations in this
              browser. Your assistance and navigation settings are kept.
            </p>
          }
        >
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" data-autofocus onClick={() => setConfirmOpen(false)}>
              Keep my visit
            </Button>
            <Button
              onClick={() => {
                resetVisit();
                setConfirmOpen(false);
                focusChoicesOnMount.current = true;
              }}
            >
              Clear progress
            </Button>
          </div>
        </Dialog>
      </section>
    );
  }

  return (
    <section aria-labelledby="begin-heading">
      <h2 id="begin-heading" ref={choicesHeading} tabIndex={-1} className="text-center text-3xl">
        Begin your visit
      </h2>
      <ul className="mt-5 flex flex-col gap-3">
        {TOUR_CHOICES.map((choice) => (
          <li key={choice.tour}>
            <button
              type="button"
              onClick={() => begin(choice.tour)}
              aria-labelledby={`tour-${choice.tour}-label`}
              aria-describedby={`tour-${choice.tour}-description`}
              className={`group flex w-full flex-col items-start gap-1 rounded-[2px] px-5 py-4 text-start transition-colors ${
                choice.tour === 'guided'
                  ? 'bg-accent text-accent-ink hover:bg-accent-hover'
                  : 'border border-rule-strong text-ink hover:border-ink hover:bg-surface-raised'
              }`}
            >
              <span id={`tour-${choice.tour}-label`} className="text-lg font-medium">
                {choice.label}
              </span>
              <span
                id={`tour-${choice.tour}-description`}
                className={`text-sm ${choice.tour === 'guided' ? 'text-accent-ink/80' : 'text-ink-soft'}`}
              >
                {choice.description}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
