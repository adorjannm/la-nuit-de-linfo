'use client';

import { useEffect, useRef } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { ROUTES } from '@/domain/constants';
import type { GalleryId } from '@/domain/types';
import { useIsHydrated } from '@/state/hydration';
import { useVisitorStore } from '@/state/visitor-store';
import {
  ARCHIVE_INTAKE_GALLERY,
  ARCHIVE_INTAKE_ID,
  formatPercent,
  formatRecordedAt,
  getIntakeRecord,
  type IntakeRecord,
  type IntakeStatus,
} from './intake-record';

const TITLE_ID = `${ARCHIVE_INTAKE_ID}-title`;

// Each status is written out in words; the colour and symbol only reinforce it.
const STAMPS: Record<IntakeStatus, { label: string; symbol?: string; className: string }> = {
  unreviewed: { label: 'Unreviewed', className: 'border-line text-ink-muted' },
  corrected: { label: 'Corrected', symbol: '✓', className: 'border-forest text-forest' },
  'flagged-original': {
    label: 'Flagged for verification',
    symbol: '⚠',
    className: 'border-[#8a2a1d] text-[#8a2a1d]',
  },
};

function statusNote(record: IntakeRecord): string {
  switch (record.status) {
    case 'unreviewed':
      return 'As the city reported it. Not checked yet.';
    case 'corrected':
      return 'Corrected after review: the duplicated solar reading is left out of the calculation. The reported rows are kept.';
    case 'flagged-original':
      return `Kept as reported but flagged: the proposed correction to ${formatPercent(record.correctedPercent)} was rejected, so the suspected duplicate is left for verification.`;
  }
}

/** The figure, with the reported value struck through once a correction is accepted. */
function Figure({ record }: { record: IntakeRecord }) {
  if (record.status !== 'corrected') {
    return <span className="text-5xl leading-none sm:text-6xl">{formatPercent(record.displayedPercent)}</span>;
  }
  return (
    <>
      <del className="text-2xl text-ink-muted">
        <span className="sr-only">Reported: </span>
        {formatPercent(record.reportedPercent)}
      </del>
      <ins className="text-5xl leading-none no-underline sm:text-6xl">
        <span className="sr-only">Corrected: </span>
        {formatPercent(record.displayedPercent)}
      </ins>
    </>
  );
}

/** Dataset and decision trail: what the figure rests on and who decided what, when and why. */
function Trail({ record, hydrated }: { record: IntakeRecord; hydrated: boolean }) {
  const latest = record.latestDecision;
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-5 gap-y-2 text-sm">
      <dt className="font-semibold">Dataset</dt>
      <dd>Synthetic, version 1</dd>
      {hydrated && (
        <>
          <dt className="font-semibold">Latest decision</dt>
          <dd>
            {latest === null
              ? 'None yet'
              : latest.decision === 'accepted'
                ? 'Correction accepted'
                : 'Correction rejected'}
          </dd>
          {latest && (
            <>
              <dt className="font-semibold">Recorded</dt>
              <dd className="tabular-nums">
                <time dateTime={latest.recordedAt}>{formatRecordedAt(latest.recordedAt)}</time>
              </dd>
              <dt className="font-semibold">Reason</dt>
              <dd className="break-words">“{latest.reason}”</dd>
            </>
          )}
          <dt className="font-semibold">On record</dt>
          <dd>
            {record.decisionCount} {record.decisionCount === 1 ? 'decision' : 'decisions'}
          </dd>
        </>
      )}
    </dl>
  );
}

/**
 * Data Detective's entry point inside the museum: a synthetic "archive intake" record shown
 * only in The Planet gallery (`ARCHIVE_INTAKE_GALLERY`); other galleries render nothing.
 * It shows the renewable share in use after the visitor's latest evidence decision, and
 * "Inspect this figure" opens the Evidence Inspector, which checks this exact figure.
 * Kept visibly apart from the sourced exhibits, the strategy and the credits
 * (PRODUCT_SPEC.md §8); it reads evidence decisions and never changes gallery progress.
 */
export function ArchiveIntake({ galleryId }: { galleryId: GalleryId }) {
  return galleryId === ARCHIVE_INTAKE_GALLERY ? <ArchiveIntakeRecord /> : null;
}

function ArchiveIntakeRecord() {
  const hydrated = useIsHydrated();
  const decisions = useVisitorStore((s) => s.evidenceDecisions);
  const section = useRef<HTMLElement>(null);

  // Arriving at #archive-intake (the inspector's way back, or a shared link): Next scrolls to
  // the record but leaves focus on <body>. Move focus here so keyboard and screen-reader
  // visitors continue from the record, not from the top of the gallery.
  useEffect(() => {
    if (window.location.hash === `#${ARCHIVE_INTAKE_ID}`) {
      section.current?.focus({ preventScroll: true });
    }
  }, []);

  // The static HTML cannot know the visitor's decisions: no figure until they have been read.
  const record = getIntakeRecord(hydrated ? decisions : []);
  if (!record) return null;
  const stamp = STAMPS[record.status];

  return (
    <section
      ref={section}
      id={ARCHIVE_INTAKE_ID}
      aria-labelledby={TITLE_ID}
      tabIndex={-1}
      className="surface-paper mt-16 scroll-mt-6 border border-dashed border-line p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id={TITLE_ID} className="text-[clamp(1.4rem,3vw,2rem)]">
          Archive intake
        </h2>
        <p className="rounded-[3px] border border-brass-deep px-2.5 py-1 text-sm font-semibold text-brass-deep">
          Synthetic training record
        </p>
      </div>
      <p className="mt-2 max-w-[62ch]">
        Before a figure joins the museum, someone checks it at the archive desk. This one was
        submitted by a fictional city.
      </p>

      <div className="mt-6 grid gap-x-12 gap-y-8 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold">Renewable share of the city’s monthly electricity</p>
          {hydrated ? (
            <>
              {/* Lining figures: the museum serif defaults to old-style numerals. */}
              <p className="mt-2 flex min-h-12 flex-wrap items-baseline gap-x-4 font-serif lining-nums tabular-nums">
                <Figure record={record} />
              </p>
              <p className="mt-3">
                <span className="sr-only">Status: </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-[3px] border-2 px-2 py-0.5 text-sm font-semibold ${stamp.className}`}
                >
                  {stamp.symbol && <span aria-hidden="true">{stamp.symbol}</span>}
                  <span>{stamp.label}</span>
                </span>
              </p>
              <p className="mt-2 max-w-[48ch] text-sm">{statusNote(record)}</p>
            </>
          ) : (
            <p className="mt-2 flex min-h-12 items-end text-ink-muted">Reading your decisions…</p>
          )}
          <ButtonLink href={ROUTES.dataDetective} variant="secondary" className="mt-5">
            Inspect this figure
          </ButtonLink>
          <p className="mt-2 max-w-[48ch] text-sm text-ink-muted">
            Check the rows and the calculation, preview the correction, then record your decision
            and its reason.
          </p>
        </div>
        <Trail record={record} hydrated={hydrated} />
      </div>

      <p className="mt-6 border-t border-stone pt-3 text-sm text-ink-muted">
        Synthetic data for the Data Detective challenge. It is not a real measurement, no exhibit
        cites it, and it does not change your strategy or credits.
      </p>
    </section>
  );
}
