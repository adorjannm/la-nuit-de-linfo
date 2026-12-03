'use client';

/**
 * A Bug dans la matrice spot: a real button that looks exactly like the text around it. The
 * cursor matches the surrounding text and nothing changes on hover, so sweeping the mouse
 * reveals nothing; the global focus ring stays for keyboard users. Selecting it logs the fault
 * in the visitor's field notes and AURA reacts.
 */
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ROUTES } from '@/domain/constants';
import { useVisitorStore } from '@/state/visitor-store';
import type { AnomalyId } from './anomalies';
import { logAnomaly, type LogResult } from './log';

/** True once the fault is in the field notes. False until stored visits are hydrated. */
export function useAnomalyFound(id: AnomalyId): boolean {
  // A boolean selector: never derive a new array here, or zustand re-renders forever.
  return useVisitorStore((s) => s.isHydrated && s.foundAnomalies.includes(id));
}

/** Found state plus a logger that remembers its last result for the status line. */
export function useAnomalyLog(id: AnomalyId) {
  const found = useAnomalyFound(id);
  const [result, setResult] = useState<LogResult | null>(null);
  return { found, result, log: () => setResult(logAnomaly(id)) };
}

const STATUS_TEXT: Record<LogResult, string> = {
  logged: 'Logged in your field notes.',
  already: 'Already in your field notes.',
  'not-ready': 'Your field notes are still opening. Try again in a moment.',
};

/** Literal class names, so Tailwind generates both. */
const CURSOR = { text: 'cursor-text', default: 'cursor-default' } as const;

export interface AnomalySpotProps {
  id: AnomalyId;
  children: ReactNode;
  /** Accessible name, only when the visible text makes a poor one (the ticking clock). */
  label?: string;
  /** The cursor of the text around the spot: `default` where that text cannot be selected. */
  cursor?: keyof typeof CURSOR;
  className?: string;
  /** Read right after the spot and before its status line, e.g. the clock's current time. */
  trailing?: ReactNode;
  /**
   * For layouts with no room for a sentence (the floor plan): the status line is read to screen
   * readers only and holds no link, because a focusable link there would be invisible.
   */
  hiddenStatus?: boolean;
  /** Styles for a visible status line. */
  statusClassName?: string;
}

/**
 * The spot and its status line. The line is always rendered, so screen readers hear the first
 * result; where it is visible it links to the field notes. A small ✦ marks a found spot; its
 * text never changes, so the jury can look again.
 */
export function AnomalySpot({
  id,
  children,
  label,
  cursor = 'text',
  className = '',
  trailing,
  hiddenStatus = false,
  statusClassName = '',
}: AnomalySpotProps) {
  const { found, result, log } = useAnomalyLog(id);
  const showLink = !hiddenStatus && (result === 'logged' || result === 'already');

  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={log}
        className={`min-h-6 ${CURSOR[cursor]} ${className}`}
      >
        {children}
        {found ? <span aria-hidden="true"> ✦</span> : null}
      </button>
      {trailing}
      <span role="status" className={`block ${hiddenStatus ? 'sr-only' : statusClassName}`}>
        {result ? STATUS_TEXT[result] : null}
        {showLink ? (
          <>
            {' '}
            <Link href={ROUTES.archive} className="underline underline-offset-4">
              Open field notes
            </Link>
          </>
        ) : null}
      </span>
    </>
  );
}
