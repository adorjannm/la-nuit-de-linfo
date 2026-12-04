'use client';

/**
 * Decision Chamber (`/council/`, docs/decision-chamber.md). After the six galleries, the visitor
 * erases exactly one item per gallery from the timeline, then confirms. All rules live in
 * `@/domain/timeline`, `@/domain/completion` and the store actions; this view only calls them.
 * Styling uses the shared tokens so the graphics teammate can restyle without touching logic.
 */
import { CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { memo, useCallback } from 'react';
import { Button, buttonClasses } from '@/components/ui/button';
import { canEnterChamber, getCompletedCount, isGalleryVisited } from '@/domain/completion';
import { GALLERY_IDS, ROUTES } from '@/domain/constants';
import { countValidErasures, findItem, getMissingErasures, isSelectionComplete } from '@/domain/timeline';
import type { GalleryId, GalleryProgress, GalleryTimeline } from '@/domain/types';
import { LedgerStamp } from '@/features/challenges/archive/spots';
import { galleryTitle } from '@/features/future/gallery-registry';
import { roomRoute } from '@/features/walkthrough/rooms/chain';
import { useIsHydrated } from '@/state/hydration';
import {
  selectErasures,
  selectErasuresConfirmed,
  selectGalleries,
  useVisitorStore,
} from '@/state/visitor-store';
import { TIMELINES } from './timeline-registry';

function listTitles(ids: readonly GalleryId[]): string {
  const titles = ids.map(galleryTitle);
  if (titles.length <= 1) return titles.join('');
  return `${titles.slice(0, -1).join(', ')} and ${titles[titles.length - 1]}`;
}

/** Galleries still to visit before the chamber accepts erasures. */
function ChamberGate({ galleries }: { galleries: Record<GalleryId, GalleryProgress> }) {
  const remaining = GALLERY_IDS.filter((id) => !isGalleryVisited(galleries[id]));
  return (
    <section aria-labelledby="chamber-gate-heading" className="mx-auto mt-10 max-w-2xl text-center">
      <h2 id="chamber-gate-heading" className="font-serif text-3xl">
        Visit every gallery first
      </h2>
      <p className="mx-auto mt-3 max-w-[52ch] text-ink-soft">
        The chamber opens once you have walked through all six galleries.{' '}
        {getCompletedCount({ galleries })} of {GALLERY_IDS.length} visited.
      </p>
      <ul className="mt-6 divide-y divide-rule border-y border-rule text-left">
        {remaining.map((id) => (
          <li key={id} className="flex items-center justify-between gap-4 py-3.5">
            <span className="font-serif text-xl">{galleryTitle(id)}</span>
            <Link href={roomRoute(id)} className={buttonClasses('secondary', 'shrink-0 text-sm')}>
              Visit<span className="sr-only"> {galleryTitle(id)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * One gallery's four items as a native radio group. Memoized (GreenSkill,
 * docs/challenges/greenskill.md): it receives only its own selected ID and stable callbacks, so
 * choosing in one gallery re-renders that gallery alone, not all six.
 */
const GalleryErasure = memo(function GalleryErasure({
  timeline,
  selectedId,
  onErase,
  onRestore,
}: {
  timeline: GalleryTimeline;
  selectedId: string | undefined;
  onErase: (galleryId: GalleryId, itemId: string) => void;
  onRestore: (galleryId: GalleryId) => void;
}) {
  const id = timeline.galleryId;
  const title = galleryTitle(id);
  const erased = findItem(timeline, selectedId);

  return (
    <fieldset className="rounded-[2px] border border-rule bg-surface-raised p-5 sm:p-6">
      <legend className="px-2 font-serif text-2xl">{title}</legend>
      <p className="text-sm text-ink-soft" aria-live="polite">
        {erased ? `Erased: ${erased.title}` : 'Choose one moment to erase.'}
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {timeline.items.map((item) => {
          const checked = item.id === erased?.id;
          const inputId = `erase-${item.id}`;
          return (
            <li key={item.id}>
              <label
                htmlFor={inputId}
                className={`flex h-full cursor-pointer gap-3 rounded-[2px] border p-4 transition-colors ${
                  checked ? 'border-alert bg-surface-sunken' : 'border-rule hover:border-rule-strong'
                }`}
              >
                <input
                  id={inputId}
                  type="radio"
                  name={`erase-${id}`}
                  value={item.id}
                  checked={checked}
                  onChange={() => onErase(id, item.id)}
                  className="mt-1.5 size-4 shrink-0 accent-[var(--alert)]"
                />
                <span className="grid gap-1.5">
                  <span className="signage text-sm text-ink-soft lining-nums">
                    {item.yearLabel}
                    {item.period === 'present' ? ' · Present' : ''}
                  </span>
                  <span className={`font-serif text-lg leading-snug ${checked ? 'line-through' : ''}`}>
                    {item.title}
                  </span>
                  {checked ? (
                    <span className="text-sm font-medium text-alert">Erased from the timeline</span>
                  ) : null}
                  <span className="text-sm">
                    <span className="font-medium">Benefit: </span>
                    {item.benefit}
                  </span>
                  <span className="text-sm">
                    <span className="font-medium">Cost: </span>
                    {item.cost}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {erased ? (
        <button
          type="button"
          onClick={() => onRestore(id)}
          className="mt-3 min-h-11 text-sm underline underline-offset-4"
        >
          Clear the choice<span className="sr-only"> for {title}</span>
        </button>
      ) : null}
    </fieldset>
  );
});

/**
 * The chamber form. `page` (`/council/`) carries its own heading and a link to the chamber room;
 * `dialog` is the same form opened from the book in the chamber room, whose dialog has the title.
 */
export function DecisionChamber({ variant = 'page' }: { variant?: 'page' | 'dialog' }) {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const erasures = useVisitorStore(selectErasures);
  const confirmed = useVisitorStore(selectErasuresConfirmed);
  const eraseItem = useVisitorStore((s) => s.eraseItem);
  const restoreItem = useVisitorStore((s) => s.restoreItem);
  const confirmErasures = useVisitorStore((s) => s.confirmErasures);

  // Stable across renders so the memoized galleries are not invalidated (rules of hooks: above
  // the early return).
  const onErase = useCallback((id: GalleryId, itemId: string) => eraseItem(id, itemId), [eraseItem]);
  const onRestore = useCallback((id: GalleryId) => restoreItem(id), [restoreItem]);

  if (!hydrated) {
    return (
      <p role="status" className="py-24 text-center font-serif text-xl text-ink-soft">
        Opening the Decision Chamber…
      </p>
    );
  }

  const open = canEnterChamber({ galleries });
  const chosen = countValidErasures(erasures, TIMELINES);
  const missing = getMissingErasures(erasures, TIMELINES);
  const complete = isSelectionComplete(erasures, TIMELINES);
  const sealed = confirmed && complete;

  return (
    <div>
      <header className="text-center">
        {variant === 'page' ? <h1 className="font-serif text-5xl sm:text-6xl">The Decision Chamber</h1> : null}
        <p className={`mx-auto max-w-2xl text-lg text-ink-soft ${variant === 'page' ? 'mt-4' : ''}`}>
          AURA can rewrite history once in every gallery. Erase exactly one moment from each
          timeline: its benefits and its costs both disappear from your 2046.
        </p>
        {/* Bug dans la matrice fault (features/challenges/archive). Always shown, gate or not. */}
        <LedgerStamp />
      </header>

      {!open ? (
        <ChamberGate galleries={galleries} />
      ) : (
        <>
          <section
            aria-labelledby="chamber-status-heading"
            className="mx-auto mt-10 max-w-xl rounded-[2px] border border-rule bg-surface-raised p-6 text-center sm:p-8"
          >
            <h2 id="chamber-status-heading" className="sr-only">
              Your choices
            </h2>
            <p aria-live="polite">
              <span className="font-serif text-5xl lining-nums tabular-nums">{chosen}</span>
              <span className="text-ink-soft"> of {GALLERY_IDS.length} galleries chosen</span>
            </p>
            {missing.length > 0 ? (
              <p className="mt-2 text-sm text-ink-soft">Still to choose: {listTitles(missing)}.</p>
            ) : null}
          </section>

          <form
            aria-label="Erase one moment per gallery"
            className="mx-auto mt-12 grid max-w-4xl gap-8"
            onSubmit={(event) => {
              event.preventDefault();
              confirmErasures();
            }}
          >
            {GALLERY_IDS.map((id) => (
              <GalleryErasure
                key={id}
                timeline={TIMELINES[id]}
                selectedId={erasures[id]}
                onErase={onErase}
                onRestore={onRestore}
              />
            ))}

            <div className="text-center" aria-live="polite">
              {sealed ? (
                <div className="grid justify-items-center gap-4">
                  <p className="flex items-center gap-2 font-medium text-highlight">
                    <CircleCheck aria-hidden="true" className="size-5" />
                    Your six erasures are confirmed. Changing one will unseal them.
                  </p>
                  <Link href={ROUTES.future} className={buttonClasses('primary')}>
                    Enter the Hall of Tomorrow
                  </Link>
                </div>
              ) : (
                <>
                  <Button type="submit" disabled={!complete}>
                    Confirm my six erasures
                  </Button>
                  {!complete ? (
                    <p className="mt-2 text-sm text-ink-soft">
                      Choose one moment in every gallery to confirm.
                    </p>
                  ) : null}
                </>
              )}
            </div>
          </form>
        </>
      )}

      {variant === 'page' ? (
        <nav aria-label="Decision Chamber" className="mt-14 flex justify-center">
          <Link href={roomRoute('chamber')} className="text-link">
            Walk into the chamber and open the book
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
