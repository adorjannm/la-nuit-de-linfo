import Link from 'next/link';
import { isGalleryComplete } from '@/domain/completion';
import { GALLERY_IDS, galleryRoute, ROUTES, STATIONS } from '@/domain/constants';
import type { GalleryId, GalleryProgress } from '@/domain/types';
import { galleryTitle, strategyLabel } from './gallery-registry';

function missingSteps(progress: GalleryProgress): string {
  const opened = STATIONS.filter((station) => progress.visited.includes(station)).length;
  const parts: string[] = [];
  if (opened < STATIONS.length) parts.push(`${opened} of ${STATIONS.length} stations opened`);
  if (progress.strategy === null) parts.push('choice pending');
  return parts.join(' · ');
}

/** Sealed Hall or letter: what is left to do, with direct links. Shown after hydration only. */
export function HallLocked({
  galleries,
  title = 'The Hall of Tomorrow is sealed',
}: {
  galleries: Record<GalleryId, GalleryProgress>;
  title?: string;
}) {
  const completed = GALLERY_IDS.filter((id) => isGalleryComplete(galleries[id])).length;

  return (
    <section aria-labelledby="hall-locked-title" className="mx-auto max-w-2xl text-center">
      <div
        aria-hidden="true"
        className="mx-auto flex h-24 w-24 items-center justify-center rounded-t-full border-2 border-brass bg-ivory font-serif text-3xl text-brass"
      >
        ✦
      </div>
      <h1 id="hall-locked-title" className="mt-6 font-serif text-4xl sm:text-5xl">
        {title}
      </h1>
      <p className="mt-4 text-lg text-charcoal/80">
        Open the three stations and submit a choice in every gallery. Your 2046 takes shape only
        when all six are complete.
      </p>

      <p className="mt-8 font-serif text-2xl" id="hall-progress-label">
        {completed} of {GALLERY_IDS.length} galleries complete
      </p>
      <div
        role="progressbar"
        aria-labelledby="hall-progress-label"
        aria-valuemin={0}
        aria-valuemax={GALLERY_IDS.length}
        aria-valuenow={completed}
        className="mx-auto mt-3 flex max-w-sm gap-1.5"
      >
        {GALLERY_IDS.map((id) => (
          <span
            key={id}
            className={`h-2 flex-1 rounded-full ${
              isGalleryComplete(galleries[id]) ? 'bg-forest' : 'bg-stone'
            }`}
          />
        ))}
      </div>

      <ul className="mt-10 divide-y divide-stone border-y border-stone text-left">
        {GALLERY_IDS.map((id) => {
          const done = isGalleryComplete(galleries[id]);
          return (
            <li key={id} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="font-serif text-lg">{galleryTitle(id)}</p>
                <p className="text-sm text-charcoal/70">
                  {done && galleries[id].strategy
                    ? `Path: ${strategyLabel(id, galleries[id].strategy)}`
                    : missingSteps(galleries[id])}
                </p>
              </div>
              {done ? (
                <span className="text-sm font-medium text-forest">✓ Complete</span>
              ) : (
                <Link
                  href={galleryRoute(id)}
                  className="shrink-0 rounded-full border border-forest px-4 py-1.5 text-sm font-medium text-forest hover:bg-forest hover:text-ivory"
                >
                  Visit<span className="sr-only"> {galleryTitle(id)}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      <nav aria-label="Hall" className="mt-8 flex flex-wrap justify-center gap-6 underline underline-offset-4">
        <Link href={ROUTES.museum}>Back to the atrium</Link>
        <Link href={ROUTES.council}>Open the Council</Link>
      </nav>
    </section>
  );
}
