'use client';

/**
 * The four places where the unstable archive shows through. Each export is a self-contained
 * block that its owner's file mounts with one line; all behaviour lives in this folder.
 */
import { useSyncExternalStore } from 'react';
import type { Exhibit } from '@/domain/types';
import { AnomalySpot, useAnomalyFound } from './anomaly-spot';
import { archiveNumber, isAnomalousArchiveNumber } from './archive-number';
import { archiveClock } from './clock';

/** Status line inside small uppercase print: back to sentence case. */
const finePrintStatus = 'mt-1 normal-case tracking-normal';
/**
 * A spot inside a line of text keeps its 24 px target, but the negative margins stop it from
 * making that line taller than the matching lines elsewhere, which would give it away.
 */
const inlineSpot = '-my-1';

/**
 * Fine print at the end of every exhibit plaque: the object's archive number. A `<div>`, so the
 * panel's paragraph spacing rules leave it alone. Only the misfiled number is a spot.
 */
export function ArchiveNumber({ exhibit }: { exhibit: Exhibit }) {
  const number = archiveNumber(exhibit.galleryId, exhibit.period);
  return (
    <div className="mt-5 border-t border-line pt-2 text-xs uppercase tracking-widest text-ink-muted">
      Archive no.{' '}
      {isAnomalousArchiveNumber(exhibit.galleryId, exhibit.period) ? (
        <AnomalySpot
          id="planet-archive-number"
          className={`${inlineSpot} uppercase tracking-widest`}
          statusClassName={finePrintStatus}
        >
          {number}
        </AnomalySpot>
      ) : (
        number
      )}
    </div>
  );
}

/** Placeholder in the static HTML, before the clock first ticks in the browser. */
const CLOCK_PLACEHOLDER = '--:--:--';
/** Where the clock rests once logged: the archive's year, read as a time. */
const CLOCK_STOPPED_AT = '20:46:00';

/** Subscribes to the shared clock while mounted; unmounting is what stops its timer. */
function RunningTime() {
  const time = useSyncExternalStore(
    archiveClock.subscribe,
    archiveClock.getSnapshot,
    archiveClock.getServerSnapshot,
  );
  return <>{time ?? CLOCK_PLACEHOLDER}</>;
}

/**
 * Atrium, under "Your visit": a clock that runs backwards from the visitor's own time. Selecting
 * it logs the fault and stops it at 20:46:00, which is also the stop control WCAG 2.2.2 asks
 * for, though nothing on screen says so, to keep the fault discreet. The button's name stays
 * "Archive clock"; the ticking time sits in a non-live sibling, read right after the button and
 * before its status line, so screen readers can read it without hearing every second.
 */
export function ArchiveClock() {
  const stopped = useAnomalyFound('atrium-clock');
  const time = stopped ? CLOCK_STOPPED_AT : <RunningTime />;
  return (
    <div className="mt-1 text-sm text-ink-muted">
      <AnomalySpot
        id="atrium-clock"
        label="Archive clock"
        className={`${inlineSpot} tabular-nums`}
        trailing={<span className="sr-only"> {time}</span>}
        statusClassName="mt-1"
      >
        <span aria-hidden="true">Archive clock · {time}</span>
      </AnomalySpot>
    </div>
  );
}

/** Council, under the credits meter: the ledger's certification stamp, dated a year too late. */
export function LedgerStamp() {
  return (
    <div className="mt-4 text-center text-xs uppercase tracking-widest text-charcoal/70">
      <AnomalySpot
        id="council-ledger"
        className={`${inlineSpot} uppercase tracking-widest`}
        statusClassName={finePrintStatus}
      >
        Ledger certified · <time dateTime="2047-12-03">3 December 2047</time>
      </AnomalySpot>
    </div>
  );
}

/**
 * Atrium floor plan, inside the locked Hall of Tomorrow: the plan's own wayfinding words, in the
 * past tense. Same type as the atrium's "You are here", and the plan's own arrow cursor (its text
 * cannot be selected). The Hall cell has no room for a sentence, so screen readers hear the
 * status line and sighted visitors see the ✦ and AURA.
 */
export function YouWereHere() {
  return (
    <AnomalySpot
      id="atrium-floor-plan"
      cursor="default"
      className="leading-tight text-[clamp(0.7rem,1.6cqi,0.875rem)] text-ink-muted"
      hiddenStatus
    >
      You were here
    </AnomalySpot>
  );
}
