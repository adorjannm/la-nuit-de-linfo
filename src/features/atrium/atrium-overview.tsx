'use client';

import Link from 'next/link';
import { Lock } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { canEnterChamber, canEnterFuture, getCompletedCount } from '@/domain/completion';
import { GALLERY_IDS, galleryRoute, ROUTES } from '@/domain/constants';
import { ArchiveClock } from '@/features/challenges/archive/spots';
import { useIsHydrated } from '@/state/hydration';
import { selectGalleries, useVisitorStore } from '@/state/visitor-store';
import { GALLERY_DIRECTORY, getGalleryName } from './gallery-directory';
import { GALLERY_STATUS_LABEL, getGalleryStatus, getNextTourGallery } from './progress';
import { STATUS_ICON } from './status-icon';

/** Progress, Decision Chamber, tour suggestion, Hall gate and the always-available gallery list. */
export function AtriumOverview() {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const tour = useVisitorStore((s) => s.tour);
  const completed = useVisitorStore(getCompletedCount);
  const unlocked = useVisitorStore(canEnterFuture);
  const chamberOpen = useVisitorStore(canEnterChamber);
  const next = getNextTourGallery({ galleries });
  const total = GALLERY_IDS.length;

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="progress-heading" aria-busy={!hydrated}>
        <h2 id="progress-heading" className="text-xl">
          Your visit
        </h2>
        {/* Bug dans la matrice fault (features/challenges/archive). */}
        <ArchiveClock />
        {hydrated ? (
          <>
            <p className="mt-2 font-serif text-2xl lining-nums">
              {completed} of {total} galleries complete
            </p>
            <p className="mt-2 text-ink-soft">
              {chamberOpen
                ? 'Every gallery is visited. The Decision Chamber is open: erase one moment per gallery.'
                : 'When all six are visited, the Decision Chamber opens.'}{' '}
              <Link href={ROUTES.council} className="text-link">
                Go to the Decision Chamber
              </Link>
            </p>
          </>
        ) : (
          <p className="mt-3 text-ink-soft">Checking your progress…</p>
        )}
      </section>

      {hydrated && tour === 'guided' ? (
        <section aria-labelledby="tour-heading" className="border-l-2 border-highlight pl-5">
          <h2 id="tour-heading" className="text-xl">
            Guided tour
          </h2>
          {next ? (
            <>
              <p className="mt-2 text-ink-soft">
                Next stop: {getGalleryName(next)}. You can still visit the galleries in any order.
              </p>
              <ButtonLink href={galleryRoute(next)} className="mt-4">
                Enter {getGalleryName(next)}
              </ButtonLink>
            </>
          ) : (
            <p className="mt-2 text-ink-soft">You have completed every gallery on the tour.</p>
          )}
        </section>
      ) : null}

      <section aria-labelledby="hall-heading">
        <h2 id="hall-heading" className="text-xl">
          Hall of Tomorrow
        </h2>
        {!hydrated ? (
          <p className="mt-2 text-ink-soft">Checking whether the Hall is open…</p>
        ) : unlocked ? (
          <>
            <p className="mt-2 text-ink-soft">
              Your six erasures are confirmed. Your 2046 is ready to explore.
            </p>
            <ButtonLink href={ROUTES.future} className="mt-4">
              Enter the Hall of Tomorrow
            </ButtonLink>
          </>
        ) : (
          <p className="mt-2 flex gap-2 text-ink-soft">
            <Lock aria-hidden="true" className="mt-1 size-4 shrink-0" />
            <span>
              {chamberOpen
                ? 'Locked. Erase one moment per gallery in the Decision Chamber and confirm to open it.'
                : `Locked. Visit ${total - completed} more ${
                    total - completed === 1 ? 'gallery' : 'galleries'
                  } (open the past and present exhibits), then confirm your erasures in the Decision Chamber.`}
            </span>
          </p>
        )}
      </section>

      <nav aria-labelledby="galleries-heading">
        <h2 id="galleries-heading" className="text-xl">
          All galleries
        </h2>
        <ul className="mt-3 divide-y divide-rule border-y border-rule">
          {GALLERY_DIRECTORY.map(({ id, name, topic, wall }) => {
            const status = getGalleryStatus(galleries[id]);
            const Icon = STATUS_ICON[status];
            return (
              <li key={id} className="flex items-center gap-3 py-3">
                {/* Paint chip: the room's wall colour. */}
                <span
                  aria-hidden="true"
                  className="size-6 shrink-0 rounded-[1px] border border-rule-strong"
                  style={{ background: wall }}
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <Link
                    href={galleryRoute(id)}
                    className="text-lg font-medium underline-offset-4 hover:underline"
                  >
                    {name}
                  </Link>
                  <span className="text-sm text-ink-soft">{topic}</span>
                </span>
                {hydrated ? (
                  <span className="flex items-center gap-1.5 text-sm text-ink-soft">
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
