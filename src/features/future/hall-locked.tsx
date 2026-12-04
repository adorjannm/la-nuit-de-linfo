import { CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { buttonClasses } from '@/components/ui/button';
import { isGalleryVisited } from '@/domain/completion';
import { GALLERY_IDS, galleryRoute, ROUTES } from '@/domain/constants';
import type { GalleryId, GalleryProgress } from '@/domain/types';
import { galleryTitle } from './gallery-registry';

function missingSteps(progress: GalleryProgress): string {
  const opened = (['past', 'present'] as const).filter((s) => progress.visited.includes(s)).length;
  return `${opened} of 2 exhibits opened`;
}

/** Point on the seal ring, in the door drawing's coordinates. */
function ringPoint(angle: number, r: number) {
  const rad = (angle * Math.PI) / 180;
  return `${120 + Math.cos(rad) * r} ${196 + Math.sin(rad) * r}`;
}

/**
 * Sealed bronze doors (decorative). The seal has one segment per gallery: each completed
 * gallery lights its segment, and the light behind the doors shows more as the visit goes on.
 */
function SealedDoors({ done }: { done: readonly boolean[] }) {
  const count = done.filter(Boolean).length;
  return (
    <svg viewBox="0 0 240 300" className="mx-auto w-44 sm:w-52" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hall-bronze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3f2f" />
          <stop offset="1" stopColor="#2b251c" />
        </linearGradient>
        <linearGradient id="hall-leak" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe1a8" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffe1a8" />
          <stop offset="1" stopColor="#ffe1a8" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {/* Stone surround and arch */}
      <path d="M20 300 V112 A100 100 0 0 1 220 112 V300" fill="#2f2b24" />
      <path d="M36 300 V114 A84 84 0 0 1 204 114 V300" fill="url(#hall-bronze)" />
      <path
        d="M20 300 V112 A100 100 0 0 1 220 112 V300"
        fill="none"
        stroke="var(--museum-brass)"
        strokeOpacity="0.7"
        strokeWidth="2"
      />
      {/* Light leaking through the gap between the leaves */}
      <rect x="118.5" y="32" width="3" height="268" fill="url(#hall-leak)" opacity={0.15 + (count / done.length) * 0.85} />
      {/* Door panels */}
      <g fill="none" stroke="#6b5c44" strokeWidth="1.5">
        <rect x="50" y="232" width="56" height="54" />
        <rect x="134" y="232" width="56" height="54" />
        <path d="M50 150 A70 70 0 0 1 106 92 V140 H50 Z" />
        <path d="M190 150 A70 70 0 0 0 134 92 V140 H190 Z" />
      </g>
      {/* The seal: six segments, one per gallery */}
      <circle cx="120" cy="196" r="38" fill="#1e1d19" stroke="#6b5c44" strokeWidth="1.5" />
      {done.map((lit, i) => {
        const start = -90 + i * 60 + 4;
        const end = -90 + (i + 1) * 60 - 4;
        return (
          <path
            key={i}
            d={`M${ringPoint(start, 28)} A28 28 0 0 1 ${ringPoint(end, 28)}`}
            fill="none"
            stroke={lit ? 'var(--museum-lamp)' : '#4a4538'}
            strokeWidth="8"
            strokeLinecap="butt"
          />
        );
      })}
      <path d="M120 186 L126 196 L120 206 L114 196 Z" fill="var(--museum-brass)" />
    </svg>
  );
}

/**
 * Sealed Hall or letter: what is left to do, with direct links. Shown after hydration only.
 * The seal lights one segment per visited gallery; once all six are visited, the remaining step
 * is confirming six erasures in the Decision Chamber.
 */
export function HallLocked({
  galleries,
  title = 'The Hall of Tomorrow is sealed',
}: {
  galleries: Record<GalleryId, GalleryProgress>;
  title?: string;
}) {
  const done = GALLERY_IDS.map((id) => isGalleryVisited(galleries[id]));
  const completed = done.filter(Boolean).length;
  const allVisited = completed === GALLERY_IDS.length;

  return (
    <section aria-labelledby="hall-locked-title" className="mx-auto max-w-2xl text-center">
      <div
        role="progressbar"
        aria-labelledby="hall-progress-label"
        aria-valuemin={0}
        aria-valuemax={GALLERY_IDS.length}
        aria-valuenow={completed}
      >
        <SealedDoors done={done} />
      </div>
      <h1 id="hall-locked-title" className="mt-8 font-serif text-4xl sm:text-5xl">
        {title}
      </h1>
      <p className="leading-relaxed mx-auto mt-4 max-w-[52ch] text-lg text-ink-soft">
        {allVisited
          ? 'You have seen every gallery. In the Decision Chamber, erase one moment from each timeline and confirm: your 2046 takes shape from those six erasures.'
          : 'Visit the past and present of every gallery, then erase one moment per gallery in the Decision Chamber. Your 2046 takes shape from those six erasures.'}
      </p>

      <p className="mt-8 font-serif text-2xl text-highlight lining-nums" id="hall-progress-label">
        {completed} of {GALLERY_IDS.length} galleries complete
      </p>

      {allVisited ? (
        <Link href={ROUTES.council} className={buttonClasses('primary', 'mt-8')}>
          Open the Decision Chamber
        </Link>
      ) : (
        <ul className="mt-8 divide-y divide-rule border-y border-rule text-left">
          {GALLERY_IDS.map((id, index) => {
            const isDone = done[index];
            return (
              <li key={id} className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <p className="font-serif text-xl">{galleryTitle(id)}</p>
                  {isDone ? null : <p className="text-sm text-ink-soft">{missingSteps(galleries[id])}</p>}
                </div>
                {isDone ? (
                  <span className="flex items-center gap-1.5 text-sm font-medium text-highlight">
                    <CircleCheck aria-hidden="true" className="size-4" />
                    Complete
                  </span>
                ) : (
                  <Link
                    href={galleryRoute(id)}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-[2px] border border-rule-strong px-4 text-sm font-medium text-ink transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink"
                  >
                    Visit<span className="sr-only"> {galleryTitle(id)}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <nav aria-label="Hall" className="mt-8 flex flex-wrap justify-center gap-6">
        <Link href={ROUTES.museum} className="text-link">
          Back to the atrium
        </Link>
        {allVisited ? null : (
          <Link href={ROUTES.council} className="text-link">
            Open the Decision Chamber
          </Link>
        )}
      </nav>
    </section>
  );
}
