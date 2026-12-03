'use client';

/**
 * The traveler's field notes (`/archive/`): the investigation page for Bug dans la matrice. One
 * card per fault, with a clue, a "Visit …" link, a hint and an answer box. A fault found by
 * selecting it in the museum shows here as restored too. Nothing on this page gates the visit,
 * and "Start a new visit" clears the notes so the hunt can be replayed.
 */
import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { StorageNotice } from '@/components/ui/storage-notice';
import { useIsHydrated } from '@/state/hydration';
import { useVisitorStore, visitorStore } from '@/state/visitor-store';
import {
  ANOMALY_IDS,
  ARCHIVE_ANOMALIES,
  FINAL_NOTE,
  countFoundAnomalies,
  type ArchiveAnomaly,
} from './anomalies';
import { ANSWER_MAX_LENGTH, matchesAnswer } from './answers';
import { logAnomaly } from './log';

const textLink = 'text-charcoal underline decoration-line underline-offset-4 hover:decoration-charcoal';

/** Pause between emptying the live region and filling it, long enough for screen readers. */
const ANNOUNCE_DELAY_MS = 100;

interface FieldNoteCardProps {
  anomaly: ArchiveAnomaly;
  number: number;
  solved: boolean;
  onAnnounce: (message: string) => void;
}

function FieldNoteCard({ anomaly, number, solved, onAnnounce }: FieldNoteCardProps) {
  const headingId = useId();
  const inputId = useId();
  const errorId = useId();
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);
  // Set on a correct answer; the restored text takes focus when it replaces the form.
  const focusRestored = useRef(false);
  const restoredRef = useCallback((node: HTMLParagraphElement | null) => {
    if (node && focusRestored.current) {
      focusRestored.current = false;
      node.focus();
    }
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!matchesAnswer(answer, anomaly.answers)) {
      setWrong(true);
      onAnnounce(`Fragment ${number}: that does not match the archive yet.`);
      return;
    }
    focusRestored.current = true;
    logAnomaly(anomaly.id);
    const restored = countFoundAnomalies(visitorStore.getState().foundAnomalies);
    onAnnounce(
      restored === ANOMALY_IDS.length
        ? `Fragment ${number} restored. All ${restored} fragments are restored: a note has appeared at the end.`
        : `Fragment ${number} restored.`,
    );
  }

  return (
    <article aria-labelledby={headingId} className="rounded-[3px] border border-line bg-white/60 p-5 sm:p-6">
      <p className="text-xs uppercase tracking-[0.25em] text-ink-muted">
        Fragment {number}
        {solved ? ' · restored' : ''}
      </p>
      <h2 id={headingId} className="mt-1 text-2xl">
        {anomaly.title}
      </h2>
      <p className="prose-serif mt-3 text-lg italic">{anomaly.clue}</p>
      <p className="mt-2 text-sm">
        <Link href={anomaly.href} className={textLink}>
          Visit {anomaly.place}
        </Link>
      </p>

      {solved ? (
        <p ref={restoredRef} tabIndex={-1} className="prose-serif mt-4 border-l-4 border-forest pl-3">
          <span aria-hidden="true">✦ </span>
          {anomaly.restored}
        </p>
      ) : (
        <>
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-charcoal">Hint</summary>
            <p className="mt-2 text-ink-muted">{anomaly.hint}</p>
          </details>
          <form noValidate onSubmit={submit} className="mt-4 flex flex-col gap-2">
            <label htmlFor={inputId} className="font-medium">
              {anomaly.question}
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id={inputId}
                name="answer"
                type="text"
                value={answer}
                onChange={(event) => {
                  setAnswer(event.currentTarget.value);
                  setWrong(false);
                }}
                maxLength={ANSWER_MAX_LENGTH}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={wrong || undefined}
                aria-describedby={wrong ? errorId : undefined}
                className="min-h-11 min-w-0 flex-1 basis-48 rounded-[3px] border border-line bg-ivory px-3"
              />
              <Button type="submit" variant="secondary">
                Restore
              </Button>
            </div>
            {wrong ? (
              <p id={errorId} className="text-sm text-charcoal">
                That doesn’t match the archive yet. Look again, then try another answer.
              </p>
            ) : null}
          </form>
        </>
      )}
    </article>
  );
}

/** Progress, the four cards and, once every fault is found, the closing note. */
export function FieldNotes() {
  const hydrated = useIsHydrated();
  const found = useVisitorStore((s) => s.foundAnomalies);
  const [announcement, setAnnouncement] = useState('');
  const announceTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(announceTimer.current), []);
  // Empty the live region first, so a repeated message (the same wrong answer twice) is heard again.
  const announce = useCallback((message: string) => {
    setAnnouncement('');
    window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => setAnnouncement(message), ANNOUNCE_DELAY_MS);
  }, []);

  if (!hydrated) {
    return (
      <p role="status" className="mt-10 text-ink-muted">
        Checking your notes…
      </p>
    );
  }

  const restored = countFoundAnomalies(found);
  const total = ANOMALY_IDS.length;

  return (
    <div className="mt-8 flex flex-col gap-8">
      <StorageNotice />
      {/* Lining figures: the serif's old-style 1 reads like a small capital I. */}
      <p className="font-serif text-2xl lining-nums">
        {restored} of {total} fragments restored
      </p>
      <ol className="flex flex-col gap-6">
        {ARCHIVE_ANOMALIES.map((anomaly, index) => (
          <li key={anomaly.id}>
            <FieldNoteCard
              anomaly={anomaly}
              number={index + 1}
              solved={found.includes(anomaly.id)}
              onAnnounce={announce}
            />
          </li>
        ))}
      </ol>
      {restored === total ? (
        <section aria-labelledby="field-notes-closing" className="border-l-4 border-brass pl-4">
          <h2 id="field-notes-closing" className="text-2xl">
            A note in your own hand
          </h2>
          <p className="prose-serif mt-3 text-lg italic">{FINAL_NOTE}</p>
        </section>
      ) : null}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
