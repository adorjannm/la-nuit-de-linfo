'use client';

/**
 * Council (`/council`): review and reallocate the shared 100-credit budget across the six
 * galleries. All budget rules live in `@/domain/decisions` and the store actions; this view
 * only calls them and reports rejections. Not gated: it is useful at any point of the visit.
 */
import { CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { memo, useCallback, useState } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { canEnterFuture, getCompletedCount, isGalleryComplete } from '@/domain/completion';
import { BUDGET_STEP, BUDGET_TOTAL, GALLERY_IDS, galleryRoute, ROUTES } from '@/domain/constants';
import { getInvestmentTier, getRemaining, getSpent } from '@/domain/decisions';
import type { GalleryId, GalleryProgress } from '@/domain/types';
import { emitCuratorEvent } from '@/features/aura/events';
import { LedgerStamp } from '@/features/challenges/archive/spots';
import { galleryTitle, strategyLabel, TIER_LABELS, TIER_LEVEL } from '@/features/future/gallery-registry';
import { useIsHydrated } from '@/state/hydration';
import { selectGalleries, useVisitorStore } from '@/state/visitor-store';

function TierMeter({ amount }: { amount: number }) {
  const level = TIER_LEVEL[getInvestmentTier(amount)];
  return (
    <span aria-hidden="true" className="flex gap-0.5">
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={`h-2 w-2 rounded-full border border-highlight ${step <= level ? 'bg-highlight' : ''}`}
        />
      ))}
    </span>
  );
}

/**
 * One gallery's allocation controls. Memoized (GreenSkill, docs/challenges/greenskill.md): a
 * ±5 click replaces only that gallery's progress object in the store, so the five other rows
 * keep identical props and are skipped instead of re-rendering on every click. Keep the
 * props stable: `onChange` comes from `useCallback` in `CouncilBoard`.
 */
const GalleryRow = memo(function GalleryRow({
  id,
  progress,
  rejected,
  onChange,
}: {
  id: GalleryId;
  progress: GalleryProgress;
  rejected: boolean;
  onChange: (id: GalleryId, amount: number) => void;
}) {
  const title = galleryTitle(id);
  const amount = progress.investment;
  const tier = getInvestmentTier(amount);
  const complete = isGalleryComplete(progress);
  const amountId = `council-amount-${id}`;

  return (
    <li className="grid gap-3 py-5 sm:grid-cols-[1fr_auto_10rem] sm:items-center sm:gap-6">
      <div>
        <h3 className="font-serif text-xl">{title}</h3>
        <p className="text-sm text-ink-soft">
          {progress.strategy ? `Path: ${strategyLabel(id, progress.strategy)}` : 'Choice pending'}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(id, amount - BUDGET_STEP)}
          disabled={amount <= 0}
          aria-describedby={amountId}
          className="h-11 w-12 rounded-full border border-rule-strong font-medium text-ink transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:border-rule disabled:text-ink-soft/40 disabled:hover:bg-transparent"
        >
          −{BUDGET_STEP}
          <span className="sr-only"> credits from {title}</span>
        </button>
        <p id={amountId} className="w-24 text-center">
          <span className="font-serif text-2xl lining-nums tabular-nums">{amount}</span>
          <span className="text-sm text-ink-soft"> credits</span>
        </p>
        <button
          type="button"
          onClick={() => onChange(id, amount + BUDGET_STEP)}
          disabled={amount >= BUDGET_TOTAL}
          aria-describedby={amountId}
          className="h-11 w-12 rounded-full border border-rule-strong font-medium text-ink transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:border-rule disabled:text-ink-soft/40 disabled:hover:bg-transparent"
        >
          +{BUDGET_STEP}
          <span className="sr-only"> credits to {title}</span>
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
        <span className="flex items-center gap-2 text-sm">
          {TIER_LABELS[tier]}
          <TierMeter amount={amount} />
        </span>
        {complete ? (
          <span className="flex items-center gap-1.5 text-sm font-medium text-highlight">
            <CircleCheck aria-hidden="true" className="size-4" />
            Complete
          </span>
        ) : (
          <Link href={galleryRoute(id)} className="text-link text-sm font-medium">
            Visit<span className="sr-only"> {title}</span> to complete
          </Link>
        )}
      </div>

      {rejected ? (
        <p role="alert" className="text-sm font-medium text-alert sm:col-span-3">
          Not enough credits. Lower another gallery first to free some up.
        </p>
      ) : null}
    </li>
  );
});

export function CouncilBoard() {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const setInvestment = useVisitorStore((s) => s.setInvestment);
  const setInvestments = useVisitorStore((s) => s.setInvestments);
  const [rejectedGallery, setRejectedGallery] = useState<GalleryId | null>(null);

  // Stable across renders so the memoized rows are not invalidated by a new function on every
  // click. Declared before the early return below (rules of hooks).
  const change = useCallback(
    (id: GalleryId, amount: number) => {
      const accepted = setInvestment(id, amount);
      if (!accepted) emitCuratorEvent({ type: 'insufficient-credits', galleryId: id });
      setRejectedGallery(accepted ? null : id);
    },
    [setInvestment],
  );

  if (!hydrated) {
    return (
      <p role="status" className="py-24 text-center font-serif text-xl text-ink-soft">
        Opening the Council…
      </p>
    );
  }

  const spent = getSpent({ galleries });
  const remaining = getRemaining({ galleries });
  const completed = getCompletedCount({ galleries });
  const unlocked = canEnterFuture({ galleries });

  function clearAll() {
    setInvestments(Object.fromEntries(GALLERY_IDS.map((id) => [id, 0])));
    setRejectedGallery(null);
  }

  return (
    <div>
      <header className="text-center">
        <h1 className="font-serif text-5xl sm:text-6xl">The Council</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-soft">
          You hold {BUDGET_TOTAL} fictional credits for the whole museum. Move them in steps of{' '}
          {BUDGET_STEP} to decide which futures grow strongest. Unspent credits are allowed.
        </p>
      </header>

      <section
        aria-labelledby="budget-heading"
        className="mx-auto mt-10 max-w-xl rounded-[2px] border border-rule bg-surface-raised p-6 sm:p-8"
      >
        <h2 id="budget-heading" className="sr-only">
          Budget
        </h2>
        <div aria-live="polite" className="grid grid-cols-2 gap-4 text-center">
          <p>
            <span className="signage block text-sm text-ink-soft">Spent</span>
            <span className="font-serif text-5xl lining-nums tabular-nums">{spent}</span>
          </p>
          <p>
            <span className="signage block text-sm text-ink-soft">Remaining</span>
            <span className="font-serif text-5xl lining-nums tabular-nums">{remaining}</span>
            <span className="text-ink-soft"> / {BUDGET_TOTAL}</span>
          </p>
        </div>
        <div
          role="meter"
          aria-label="Credits spent"
          aria-valuemin={0}
          aria-valuemax={BUDGET_TOTAL}
          aria-valuenow={spent}
          className="mt-5 h-2.5 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-rule"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500"
            style={{ width: `${(spent / BUDGET_TOTAL) * 100}%` }}
          />
        </div>
        {/* Bug dans la matrice fault (features/challenges/archive). */}
        <LedgerStamp />
      </section>

      <section aria-labelledby="galleries-heading" className="mx-auto mt-12 max-w-4xl">
        <div className="flex items-baseline justify-between">
          <h2 id="galleries-heading" className="font-serif text-3xl">
            Your six galleries
          </h2>
          <p className="text-sm text-ink-soft">
            {completed} of {GALLERY_IDS.length} complete
          </p>
        </div>
        <ul className="mt-4 divide-y divide-rule border-y border-rule">
          {GALLERY_IDS.map((id) => (
            <GalleryRow
              key={id}
              id={id}
              progress={galleries[id]}
              rejected={rejectedGallery === id}
              onChange={change}
            />
          ))}
        </ul>
        <div className="mt-4 text-right">
          <button
            type="button"
            onClick={clearAll}
            disabled={spent === 0}
            className="text-sm underline underline-offset-4 disabled:cursor-not-allowed disabled:text-ink-soft/50 disabled:no-underline"
          >
            Clear all allocations
          </button>
        </div>
      </section>

      <nav
        aria-label="Council"
        className="mt-14 flex flex-col items-center justify-center gap-4 sm:flex-row"
      >
        {unlocked ? (
          <>
            <Link href={ROUTES.future} className={buttonClasses('primary')}>
              Enter the Hall of Tomorrow
            </Link>
            <Link href={ROUTES.letter} className="text-link">
              Read your letter
            </Link>
          </>
        ) : (
          <p className="text-ink-soft">
            Complete {GALLERY_IDS.length - completed} more{' '}
            {GALLERY_IDS.length - completed === 1 ? 'gallery' : 'galleries'} to open the Hall of
            Tomorrow.
          </p>
        )}
        <Link href={ROUTES.museum} className="text-link">
          Back to the atrium
        </Link>
      </nav>
    </div>
  );
}
