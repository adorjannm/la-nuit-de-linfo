'use client';

/**
 * The four places where the unstable archive shows through. Each export is a self-contained
 * block that its owner's file mounts with one line, except the open Hall's marker, which also
 * moves the Hall's label up; all behaviour lives in this folder.
 */
import { useState, useSyncExternalStore, type CSSProperties } from 'react';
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
    <div className="mt-5 border-t border-rule pt-2 text-xs uppercase tracking-widest text-ink-soft">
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
 * Atrium, under "Your visit": a clock that runs backwards from the visitor's own time, in the same
 * muted text as the rest of that panel. Selecting it logs the fault and stops it at 20:46:00 for
 * good. Nothing on screen says so, to keep the fault discreet, so it is not offered as a WCAG
 * 2.2.2 stop control. The button's name stays "Archive clock"; the ticking time sits in a
 * non-live sibling, read right after the button and before its status line, so screen readers
 * can read it without hearing every second.
 */
export function ArchiveClock() {
  const stopped = useAnomalyFound('atrium-clock');
  const time = stopped ? CLOCK_STOPPED_AT : <RunningTime />;
  return (
    <div className="mt-1 text-sm text-ink-soft">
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

/**
 * Council, under the credits meter: the ledger's certification stamp, dated a year too late. Set
 * like the board's own captions ("Spent", "Remaining").
 */
export function LedgerStamp() {
  return (
    <div className="signage mt-4 text-center text-sm text-ink-soft">
      <AnomalySpot id="council-ledger" className={inlineSpot} statusClassName="mt-1">
        Ledger certified · <time dateTime="2047-12-03">3 December 2047</time>
      </AnomalySpot>
    </div>
  );
}

/** The size of the atrium's own "You are here" on the floor plan. */
const markerSize = 'text-[clamp(0.7rem,1.7cqi,0.875rem)]';

/**
 * Atrium floor plan, inside the locked Hall of Tomorrow: the plan's own wayfinding words, in the
 * past tense. Same size and colour as the atrium's "You are here", on the dark chip the Hall's
 * other labels use, with the plan's own arrow cursor (its text cannot be selected). The Hall cell
 * has no room for a sentence, so screen readers hear the status line and sighted visitors see
 * the ✦ and AURA.
 */
export function YouWereHere() {
  return (
    <AnomalySpot id="atrium-floor-plan" cursor="default" className={`${markerSize} text-highlight`} hiddenStatus>
      {/* The chip, not the 24 px button, is what shows: as tall as the "Locked" chip. */}
      <span className="inline-block rounded-[2px] bg-night/80 px-1">You were here</span>
    </AnomalySpot>
  );
}

/**
 * Whether the open Hall still shows "You were here". It does only if the fault was not in the field
 * notes when the open Hall first showed on this page. After a find it stays until the visitor
 * leaves the page, so its ✦ and status line can show; the next visit to the atrium drops it.
 */
export function useYouWereHereInOpenHall(hallOpen: boolean): boolean {
  const found = useAnomalyFound('atrium-floor-plan');
  // Decided on the first render with the Hall open: stored visits are loaded by then.
  const [keep, setKeep] = useState<boolean | null>(null);
  if (hallOpen && keep === null) setKeep(!found);
  return hallOpen && keep === true;
}

/**
 * Bottom padding for the open Hall's link while the marker shows: the plan's own 8 px plus the
 * marker's 24 px and the 4 px gap between labels, so the Hall's name and "Open" clear it.
 */
export const OPEN_HALL_MARKER_ROOM = 'pb-9';

/**
 * The same fault once the Hall is open, laid over the bottom of the Hall's room. It is a sibling
 * of the Hall's link, never inside it, and only the marker takes the pointer, so the rest of the
 * room still opens the Hall. Lit like the Hall page once it opens: deep gold text on an ivory chip
 * that hides the plinth behind it, and a deep gold focus ring, since the atrium's lamp-coloured
 * ring would vanish on ivory.
 */
export function YouWereHereInOpenHall({ style }: { style: CSSProperties }) {
  return (
    <div style={style} className="pointer-events-none absolute flex flex-col items-center justify-end pb-2">
      <AnomalySpot
        id="atrium-floor-plan"
        cursor="default"
        className={`pointer-events-auto ${markerSize} text-gold-deep [--focus:var(--museum-gold-deep)]`}
        hiddenStatus
      >
        <span className="inline-block rounded-[2px] bg-ivory px-1">You were here</span>
      </AnomalySpot>
    </div>
  );
}
