'use client';

import Link from 'next/link';
import { useId, useState, type FormEvent } from 'react';
import { useIsHydrated } from '@/state/hydration';
import { selectStorageAvailable, useVisitorStore } from '@/state/visitor-store';
import {
  DATASET_V1,
  analyse,
  buildDecision,
  createDecisionId,
  getCurrentValue,
  type Analysis,
  type DecisionChoice,
} from './calculation';
import { ARCHIVE_INTAKE_HREF, formatPercent, formatUtcTime } from './intake-record';

const ANALYSIS = analyse(DATASET_V1) as Analysis;
const DUPLICATE_OF = new Map(ANALYSIS.findings.map((f) => [f.duplicateId, f.originalId]));
const rowNumber = (id: string) => DATASET_V1.findIndex((r) => r.id === id) + 1;

// Shared with the Planet's archive intake record, so both write figures the same way.
const pct = formatPercent;
const pp = (value: number) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)} pp`;

const STATUS_TEXT = {
  unreviewed: 'Unreviewed — the original figure is still in use.',
  corrected: 'Correction accepted — the corrected figure is now in use.',
  'flagged-original': 'Correction rejected — the original figure is kept, but stays flagged.',
} as const;

function ShareBar({ label, percent }: { label: string; percent: number }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{pct(percent)}</span>
      </div>
      <div className="mt-1 h-3 w-full rounded-sm bg-stone/60" aria-hidden="true">
        <div className="h-3 rounded-sm bg-forest" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function EvidenceInspector() {
  const hydrated = useIsHydrated();
  const storageAvailable = useVisitorStore(selectStorageAvailable);
  const decisions = useVisitorStore((s) => s.evidenceDecisions);
  const recordEvidence = useVisitorStore((s) => s.recordEvidence);

  const [choice, setChoice] = useState<DecisionChoice | null>(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const reasonId = useId();
  const errorId = useId();

  const current = getCurrentValue(ANALYSIS, hydrated ? decisions : []);
  const { original, corrected, differencePp } = ANALYSIS;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!choice) {
      setError('Choose whether to accept or reject the correction.');
      return;
    }
    const result = buildDecision({
      id: createDecisionId(),
      analysis: ANALYSIS,
      choice,
      reason,
      now: new Date(),
    });
    if (!result.ok) {
      setError(
        result.error === 'empty-reason'
          ? 'Write a short rationale before recording your decision.'
          : result.error === 'reason-too-long'
            ? 'The rationale is too long (1000 characters maximum).'
            : 'This decision could not be recorded.',
      );
      return;
    }
    recordEvidence(result.decision);
    setError(null);
    setReason('');
    setChoice(null);
    setAnnouncement(
      choice === 'accepted'
        ? `Correction accepted. The renewable share is now ${pct(corrected.percent)}.`
        : `Correction rejected. The original ${pct(original.percent)} is kept and flagged for verification.`,
    );
  }

  return (
    <div className="space-y-12">
      <p className="rounded-sm border border-forest/40 bg-white/60 px-4 py-3 text-sm">
        <strong>Synthetic training dataset.</strong> These figures describe an imaginary city and
        are not real measurements. They are kept separate from the museum&apos;s scientific
        sources and from your investment choices.
      </p>

      {!storageAvailable && (
        <p role="status" className="rounded-sm border border-charcoal/30 px-4 py-3 text-sm">
          Your browser is not allowing this site to save data. Decisions will be kept only until
          you close or reload the page.
        </p>
      )}

      <section aria-labelledby="ev-data">
        <h2 id="ev-data" className="font-serif text-2xl">
          1. The data
        </h2>
        <p className="mt-2">Monthly electricity production reported for the city, in megawatt-hours.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Reported electricity production, synthetic dataset version 1</caption>
            <thead>
              <tr className="border-b border-charcoal/30">
                <th scope="col" className="py-2 pr-4">Row</th>
                <th scope="col" className="py-2 pr-4">Source</th>
                <th scope="col" className="py-2 pr-4">Type</th>
                <th scope="col" className="py-2 pr-4 text-right">MWh</th>
                <th scope="col" className="py-2">Check</th>
              </tr>
            </thead>
            <tbody>
              {DATASET_V1.map((row, i) => {
                const dupOf = DUPLICATE_OF.get(row.id);
                return (
                  <tr
                    key={row.id}
                    className={`border-b border-charcoal/10 ${dupOf ? 'bg-[#f3e3d3]' : ''}`}
                  >
                    <td className="py-2 pr-4 tabular-nums">{i + 1}</td>
                    <td className="py-2 pr-4">{row.source}</td>
                    <td className="py-2 pr-4">{row.category === 'renewable' ? 'Renewable' : 'Non-renewable'}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{row.mwh}</td>
                    <td className="py-2">
                      {dupOf ? (
                        <strong>⚠ Duplicate of row {rowNumber(dupOf)}</strong>
                      ) : (
                        <span>OK</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="ev-calc">
        <h2 id="ev-calc" className="font-serif text-2xl">
          2. How the figure is calculated
        </h2>
        <p className="mt-2">
          Renewable share = 100 × renewable energy ÷ total energy.
        </p>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-sm border border-charcoal/20 p-4">
            <dt className="font-semibold">As reported (all rows)</dt>
            <dd className="mt-2 tabular-nums">
              100 × (40 + 20 + 40) ÷ (40 + 20 + 40 + 40)
              <br />= 100 × {original.renewableMWh} ÷ {original.totalMWh} ={' '}
              <strong>{pct(original.percent)}</strong>
            </dd>
          </div>
          <div className="rounded-sm border border-dashed border-forest p-4">
            <dt className="font-semibold">
              Corrected preview <span className="font-normal">(not applied)</span>
            </dt>
            <dd className="mt-2 tabular-nums">
              Without row {rowNumber(ANALYSIS.findings[0].duplicateId)}: 100 × (40 + 20) ÷ (40 + 20 + 40)
              <br />= 100 × {corrected.renewableMWh} ÷ {corrected.totalMWh} ={' '}
              <strong>{pct(corrected.percent)}</strong>
            </dd>
          </div>
        </dl>
        <p className="mt-4">
          The duplicated solar reading inflates the renewable share by{' '}
          <strong>{Math.abs(differencePp).toFixed(1)} percentage points</strong>. The
          difference after correction is {pp(differencePp)}.
        </p>
      </section>

      <section aria-labelledby="ev-compare">
        <h2 id="ev-compare" className="font-serif text-2xl">
          3. Compare
        </h2>
        <div className="mt-4 max-w-xl space-y-4">
          <ShareBar label="As reported" percent={original.percent} />
          <ShareBar label="Corrected preview" percent={corrected.percent} />
        </div>
        <p className="mt-6 rounded-sm bg-white/60 px-4 py-3">
          <span className="font-semibold">Figure in use: {pct(current.percent)}.</span>{' '}
          {hydrated ? STATUS_TEXT[current.status] : 'Loading your saved decisions…'}
        </p>
      </section>

      <section aria-labelledby="ev-decide">
        <h2 id="ev-decide" className="font-serif text-2xl">
          4. Your decision
        </h2>
        <form onSubmit={onSubmit} className="mt-4 max-w-xl space-y-4" noValidate>
          <fieldset>
            <legend className="font-semibold">Apply the correction?</legend>
            <div className="mt-2 space-y-2">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="evidence-choice"
                  value="accepted"
                  checked={choice === 'accepted'}
                  onChange={() => setChoice('accepted')}
                />
                Accept — use {pct(corrected.percent)}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="evidence-choice"
                  value="rejected"
                  checked={choice === 'rejected'}
                  onChange={() => setChoice('rejected')}
                />
                Reject — keep {pct(original.percent)}, flagged
              </label>
            </div>
          </fieldset>
          <div>
            <label htmlFor={reasonId} className="font-semibold">
              Rationale <span className="font-normal">(required)</span>
            </label>
            <textarea
              id={reasonId}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={1000}
              rows={3}
              aria-describedby={error ? errorId : undefined}
              aria-invalid={error ? true : undefined}
              className="mt-1 block w-full rounded-sm border border-charcoal/40 bg-white p-2"
            />
          </div>
          {error && (
            <p id={errorId} role="alert" className="font-semibold text-[#8a2a1d]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={!hydrated}
            className="rounded-sm bg-forest px-5 py-2 font-semibold text-ivory disabled:opacity-60"
          >
            Record decision
          </button>
        </form>
        {/* Always mounted so the live region announces; visible once a decision is recorded. */}
        <p
          role="status"
          aria-live="polite"
          className={
            announcement
              ? 'mt-6 max-w-xl rounded-sm border border-forest/40 bg-white/60 px-4 py-3'
              : 'sr-only'
          }
        >
          {announcement}
        </p>
        {announcement && (
          <p className="mt-3">
            <Link
              href={ARCHIVE_INTAKE_HREF}
              className="font-semibold text-forest underline underline-offset-4"
            >
              Back to the figure in The Planet
            </Link>
          </p>
        )}
      </section>

      <section aria-labelledby="ev-audit">
        <h2 id="ev-audit" className="font-serif text-2xl">
          5. Audit trail
        </h2>
        <p className="mt-2 text-sm">
          Every decision is kept, newest last, and stored only on this device. Entries are never
          edited; a new decision supersedes the previous one.
        </p>
        {!hydrated ? (
          <p className="mt-4">Loading…</p>
        ) : decisions.length === 0 ? (
          <p className="mt-4">No decisions recorded yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Recorded evidence decisions</caption>
              <thead>
                <tr className="border-b border-charcoal/30">
                  <th scope="col" className="py-2 pr-4">Recorded (UTC)</th>
                  <th scope="col" className="py-2 pr-4">Decision</th>
                  <th scope="col" className="py-2 pr-4 text-right">Before</th>
                  <th scope="col" className="py-2 pr-4 text-right">After</th>
                  <th scope="col" className="py-2">Rationale</th>
                </tr>
              </thead>
              <tbody>
                {decisions.map((d) => (
                  <tr key={d.id} className="border-b border-charcoal/10 align-top">
                    <td className="py-2 pr-4 tabular-nums">
                      <time dateTime={d.recordedAt}>{formatUtcTime(d.recordedAt)}</time>
                    </td>
                    <td className="py-2 pr-4">{d.decision === 'accepted' ? 'Accepted' : 'Rejected'}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{pct(d.originalPercent)}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{pct(d.correctedPercent)}</td>
                    <td className="py-2 break-words">{d.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
