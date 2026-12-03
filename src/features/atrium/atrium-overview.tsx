'use client';

import Link from 'next/link';
import { Circle, CircleCheck, CircleDot, Lock } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { canEnterFuture, getCompletedCount } from '@/domain/completion';
import { BUDGET_TOTAL, GALLERY_IDS, galleryRoute, ROUTES } from '@/domain/constants';
import { getRemaining, getSpent } from '@/domain/decisions';
import { useIsHydrated } from '@/state/hydration';
import { selectGalleries, useVisitorStore } from '@/state/visitor-store';
import { GALLERY_DIRECTORY, getGalleryName } from './gallery-directory';
import {
  GALLERY_STATUS_LABEL,
  getGalleryStatus,
  getNextTourGallery,
  type GalleryStatus,
} from './progress';

const STATUS_ICON: Record<GalleryStatus, typeof Circle> = {
  'not-started': Circle,
  'in-progress': CircleDot,
  complete: CircleCheck,
};

/** Progress, credits, tour suggestion, Hall gate and the always-available gallery list. */
export function AtriumOverview() {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const tour = useVisitorStore((s) => s.tour);
  const completed = useVisitorStore(getCompletedCount);
  const unlocked = useVisitorStore(canEnterFuture);
  const spent = useVisitorStore(getSpent);
  const remaining = useVisitorStore(getRemaining);
  const next = getNextTourGallery({ galleries });
  const total = GALLERY_IDS.length;

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="progress-heading" aria-busy={!hydrated}>
        <h2 id="progress-heading" className="text-2xl">
          Your visit
        </h2>
        {hydrated ? (
          <>
            <p className="mt-3 text-lg">
              {completed} of {total} galleries complete
            </p>
            <ol aria-hidden="true" className="mt-3 grid grid-cols-6 gap-1.5">
              {GALLERY_DIRECTORY.map(({ id, accent }) => (
                <li
                  key={id}
                  className="h-2 rounded-[1px] border border-line"
                  style={
                    getGalleryStatus(galleries[id]) === 'complete'
                      ? { background: accent, borderColor: accent }
                      : undefined
                  }
                />
              ))}
            </ol>
            <p className="mt-4 text-ink-muted">
              {spent} of {BUDGET_TOTAL} credits allocated, {remaining} remaining.{' '}
              <Link
                href={ROUTES.council}
                className="text-charcoal underline decoration-line underline-offset-4 hover:decoration-charcoal"
              >
                Review your budget in the Council
              </Link>
            </p>
          </>
        ) : (
          <p className="mt-3 text-ink-muted">Checking your progress…</p>
        )}
      </section>

      {hydrated && tour === 'guided' ? (
        <section aria-labelledby="tour-heading" className="border-l-4 border-brass pl-4">
          <h2 id="tour-heading" className="text-xl">
            Guided tour
          </h2>
          {next ? (
            <>
              <p className="mt-2 text-ink-muted">
                Next stop: {getGalleryName(next)}. You can still visit the galleries in any order.
              </p>
              <ButtonLink href={galleryRoute(next)} className="mt-4">
                Enter {getGalleryName(next)}
              </ButtonLink>
            </>
          ) : (
            <p className="mt-2 text-ink-muted">You have completed every gallery on the tour.</p>
          )}
        </section>
      ) : null}

      <section aria-labelledby="hall-heading">
        <h2 id="hall-heading" className="text-xl">
          Hall of Tomorrow
        </h2>
        {!hydrated ? (
          <p className="mt-2 text-ink-muted">Checking whether the Hall is open…</p>
        ) : unlocked ? (
          <>
            <p className="mt-2 text-ink-muted">
              All six galleries are complete. Your 2046 is ready to explore.
            </p>
            <ButtonLink href={ROUTES.future} className="mt-4">
              Enter the Hall of Tomorrow
            </ButtonLink>
          </>
        ) : (
          <p className="mt-2 flex gap-2 text-ink-muted">
            <Lock aria-hidden="true" className="mt-1 size-4 shrink-0" />
            <span>
              Locked. Complete {total - completed} more{' '}
              {total - completed === 1 ? 'gallery' : 'galleries'} to open it: open the past,
              present and future stations, then choose a strategy.
            </span>
          </p>
        )}
      </section>

      <nav aria-labelledby="galleries-heading">
        <h2 id="galleries-heading" className="text-xl">
          All galleries
        </h2>
        <ul className="mt-3 divide-y divide-stone border-y border-stone">
          {GALLERY_DIRECTORY.map(({ id, name, topic, accent }) => {
            const status = getGalleryStatus(galleries[id]);
            const Icon = STATUS_ICON[status];
            return (
              <li key={id} className="flex items-center gap-3 py-3">
                <span
                  aria-hidden="true"
                  className="h-8 w-1 shrink-0 rounded-[1px]"
                  style={{ background: accent }}
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <Link
                    href={galleryRoute(id)}
                    className="font-serif text-lg underline-offset-4 hover:underline"
                  >
                    {name}
                  </Link>
                  <span className="text-sm text-ink-muted">{topic}</span>
                </span>
                {hydrated ? (
                  <span className="flex items-center gap-1.5 text-sm text-ink-muted">
                    <Icon aria-hidden="true" className="size-4" />
                    {GALLERY_STATUS_LABEL[status]}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
