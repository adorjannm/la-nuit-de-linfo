'use client';

/**
 * Credit allocation for one gallery, designed to sit in the gallery's decision chamber under
 * the strategy form (D3 owns where it is mounted). Self-contained: reads and writes the
 * shared store, reports rejections to AURA, and links to the Council for the full budget.
 *
 * Usage: <GalleryInvestment galleryId={gallery.id} />
 */
import Link from 'next/link';
import { useState } from 'react';
import { BUDGET_STEP, BUDGET_TOTAL, ROUTES } from '@/domain/constants';
import { getInvestmentPreview, getRemaining } from '@/domain/decisions';
import type { GalleryId } from '@/domain/types';
import { emitCuratorEvent } from '@/features/aura/events';
import { galleryTitle, HALL_GALLERIES, TIER_LABELS, TIER_LEVEL } from '@/features/future/gallery-registry';
import { useIsHydrated } from '@/state/hydration';
import { selectGalleries, useVisitorStore } from '@/state/visitor-store';

export function GalleryInvestment({ galleryId }: { galleryId: GalleryId }) {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const setInvestment = useVisitorStore((s) => s.setInvestment);
  const [rejected, setRejected] = useState(false);

  const progress = galleries[galleryId];
  const amount = progress.investment;
  const remaining = getRemaining({ galleries });
  const gallery = HALL_GALLERIES[galleryId];
  const preview = gallery ? getInvestmentPreview(gallery, progress) : null;
  const level = preview ? TIER_LEVEL[preview.tier] : 0;
  const title = galleryTitle(galleryId);
  const headingId = `invest-${galleryId}`;

  function change(next: number) {
    const accepted = setInvestment(galleryId, next);
    if (!accepted) emitCuratorEvent({ type: 'insufficient-credits', galleryId });
    setRejected(!accepted);
  }

  const buttonClass =
    'h-10 w-12 rounded-full border border-forest font-medium text-forest hover:bg-forest hover:text-ivory disabled:cursor-not-allowed disabled:border-stone disabled:text-stone disabled:hover:bg-transparent';

  return (
    <section aria-labelledby={headingId} className="mt-6 rounded border border-brass/50 bg-white/60 p-4">
      <h3 id={headingId} className="font-serif text-xl">
        Invest in this future
      </h3>
      <p className="mt-1 text-sm text-charcoal/70">
        Credits are shared across all six galleries. More credits make this future grow stronger.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={buttonClass}
          disabled={!hydrated || amount <= 0}
          onClick={() => change(amount - BUDGET_STEP)}
        >
          −{BUDGET_STEP}
          <span className="sr-only"> credits from {title}</span>
        </button>
        <p className="w-24 text-center" aria-live="polite">
          <span className="font-serif text-2xl">{amount}</span>
          <span className="text-sm text-charcoal/70"> credits</span>
        </p>
        <button
          type="button"
          className={buttonClass}
          disabled={!hydrated || amount >= BUDGET_TOTAL}
          onClick={() => change(amount + BUDGET_STEP)}
        >
          +{BUDGET_STEP}
          <span className="sr-only"> credits to {title}</span>
        </button>
        <p className="text-sm">
          {remaining} of {BUDGET_TOTAL} credits left
        </p>
      </div>

      {rejected ? (
        <p role="alert" className="mt-2 text-sm font-medium text-[#8a2c1d]">
          Not enough credits. Lower another gallery in the Council to free some up.
        </p>
      ) : null}

      {preview ? (
        <div className="mt-4 border-t border-stone pt-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            {TIER_LABELS[preview.tier]}
            <span aria-hidden="true" className="flex gap-0.5">
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  className={`h-2 w-2 rounded-full border border-forest ${step <= level ? 'bg-forest' : ''}`}
                />
              ))}
            </span>
            {preview.isPreview ? (
              <span className="rounded-full border border-charcoal/20 px-2 text-xs">Preview</span>
            ) : null}
          </p>
          <p className="mt-1 text-sm">{preview.description}</p>
        </div>
      ) : null}

      <Link href={ROUTES.council} className="mt-3 inline-block text-sm underline underline-offset-4">
        Manage all credits in the Council
      </Link>
    </section>
  );
}
