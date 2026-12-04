'use client';

import { useId, useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { TOPIC_IDS, type TopicId } from '../contracts';
import { TOPICS } from '../content';
import { TIMELINE_COLORS } from '../theme';
import { useTourStore } from '../state/tour-store';
import { appendEntry, makeEntry, openPending, readLog, type AuditDecision, type AuditEntry } from './audit-log';
import {
  AUDIT_FORMULA,
  AUDIT_RULE_TEXT,
  buildAuditCase,
  indexFromRows,
  overallFromRows,
  witnessedFromRows,
  witnessedOverallFromRows,
  type LedgerRow,
} from './ledger';

const FLAG = '#ff6b6b';
const INK = '#f1ebdd';
const MUTED = '#b9b2a3';

const section: CSSProperties = {
  marginTop: 20,
  paddingTop: 16,
  borderTop: '1px solid rgb(255 255 255 / 0.12)',
};
const h3: CSSProperties = { margin: '0 0 8px', fontSize: 17, fontWeight: 700, letterSpacing: '-0.01em' };
const cell: CSSProperties = { padding: '6px 8px', borderBottom: '1px solid rgb(255 255 255 / 0.08)', verticalAlign: 'top', textAlign: 'left' };
const button: CSSProperties = {
  font: 'inherit',
  color: INK,
  background: 'rgb(255 255 255 / 0.06)',
  border: '1px solid rgb(255 255 255 / 0.25)',
  borderRadius: 8,
  padding: '8px 14px',
  cursor: 'pointer',
};
const field: CSSProperties = {
  font: 'inherit',
  color: INK,
  background: 'rgb(0 0 0 / 0.35)',
  border: '1px solid rgb(255 255 255 / 0.25)',
  borderRadius: 8,
  padding: '8px 10px',
};

const signed = (value: number) => (value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0');
const topicName = (topic: TopicId | 'overall') => (topic === 'overall' ? 'Overall' : TOPICS[topic].name);

function RowsTable({ rows, flagged, caption }: { rows: readonly LedgerRow[]; flagged: ReadonlySet<LedgerRow>; caption: string }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <caption style={{ textAlign: 'left', color: MUTED, paddingBottom: 6 }}>{caption}</caption>
        <thead>
          <tr>
            <th scope="col" style={cell}>Room</th>
            <th scope="col" style={cell}>Erased item</th>
            <th scope="col" style={cell}>Topic moved</th>
            <th scope="col" style={{ ...cell, textAlign: 'right' }}>Points</th>
            <th scope="col" style={cell}>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const isFlagged = flagged.has(row);
            return (
              <tr
                key={row.id}
                style={isFlagged ? { background: 'rgb(255 107 107 / 0.14)', outline: `2px dashed ${FLAG}`, outlineOffset: -2 } : undefined}
              >
                <td style={cell}>{row.fromTopic ? TOPICS[row.fromTopic].name : 'Baseline'}</td>
                <td style={cell}>
                  {isFlagged ? <strong style={{ color: FLAG }}>Counted twice: </strong> : null}
                  {row.itemTitle ?? '(2046 on record)'}
                </td>
                <td style={cell}>{TOPICS[row.topic].name}</td>
                <td style={{ ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                  {row.kind === 'baseline' ? row.points : signed(row.points)}
                </td>
                <td style={{ ...cell, color: MUTED }}>{row.note}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Figure({ label, value, color, hint }: { label: string; value: number; color: string; hint: string }) {
  return (
    <div style={{ flex: '1 1 140px', padding: 12, borderRadius: 10, border: `1px solid ${color}`, background: 'rgb(0 0 0 / 0.25)' }}>
      <div style={{ fontSize: 12, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
      <div style={{ fontSize: 40, fontWeight: 800, color, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ fontSize: 12, color: MUTED }}>{hint}</div>
    </div>
  );
}

/** The audit desk's content: result, source rows, replay of the inconsistent copy, decision, log. */
export function AuditDesk() {
  const deletions = useTourStore((state) => state.deletions);
  const audit = useMemo(() => buildAuditCase(deletions), [deletions]);
  const [chosen, setChosen] = useState<TopicId | null>(null);
  const topic = chosen ?? audit.affectedTopic;
  const [log, setLog] = useState<AuditEntry[]>(readLog);
  const [decision, setDecision] = useState<AuditDecision>('accepted');
  const [reason, setReason] = useState('');
  const [resolves, setResolves] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const ids = { topic: useId(), reason: useId(), resolves: useId(), error: useId() };

  const flagged = useMemo(() => new Set(audit.anomalies.flagged), [audit]);
  const ledgerTopicRows = audit.ledger.filter((row) => row.topic === topic);
  const copyTopicRows = audit.copy.filter((row) => row.topic === topic);

  const yours = indexFromRows(audit.ledger, topic);
  const witnessed = witnessedFromRows(audit.ledger, topic);
  const yoursOverall = overallFromRows(audit.ledger);
  const witnessedOverall = witnessedOverallFromRows(audit.ledger);

  const original = indexFromRows(audit.copy, topic);
  const corrected = indexFromRows(audit.corrected, topic);
  const originalOverall = overallFromRows(audit.copy);
  const correctedOverall = overallFromRows(audit.corrected);
  const pending = openPending(log);

  function submit(event: FormEvent) {
    event.preventDefault();
    const entry = makeEntry({ topic, original, corrected, decision, reason, ...(resolves ? { resolves } : {}) });
    if (!entry) {
      setError('Write a reason before recording the decision.');
      return;
    }
    setLog((current) => appendEntry(current, entry));
    setReason('');
    setResolves('');
    setError('');
    setStatus(`Recorded: ${decision === 'accepted' ? 'correction accepted' : 'left pending review'} for ${topicName(topic)}.`);
  }

  return (
    <div style={{ color: INK, font: '15px/1.5 "Bricolage Grotesque Variable", system-ui, sans-serif' }}>
      <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>Audit desk: can you trust your 2046 index?</h2>
      <p style={{ margin: '4px 0 0', color: MUTED }}>
        Both 2046s are fiction. The index is calculated from your erasures; here you can check every step.
      </p>
      {audit.demo ? (
        <p role="note" style={{ margin: '10px 0 0', padding: 10, borderRadius: 8, border: '1px dashed rgb(255 255 255 / 0.3)' }}>
          You have not erased anything yet, so the desk uses a demonstration set: the first exhibit of every room is erased.
        </p>
      ) : null}

      <section style={section} aria-labelledby={`${ids.topic}-result`}>
        <h3 id={`${ids.topic}-result`} style={h3}>1. The result</h3>
        <p style={{ margin: '0 0 8px', fontSize: 18 }}>
          Your 2046: <strong style={{ color: TIMELINE_COLORS.yours }}>{yoursOverall}</strong> · on record:{' '}
          <strong style={{ color: TIMELINE_COLORS.witnessed }}>{witnessedOverall}</strong> (overall)
        </p>
        <label htmlFor={ids.topic} style={{ marginRight: 8 }}>Topic</label>
        <select id={ids.topic} value={topic} onChange={(event) => setChosen(event.target.value as TopicId)} style={field}>
          {TOPIC_IDS.map((id) => (
            <option key={id} value={id}>{TOPICS[id].name}</option>
          ))}
        </select>
        <p style={{ margin: '8px 0 0', fontSize: 18 }}>
          {TOPICS[topic].name}: your 2046 <strong style={{ color: TIMELINE_COLORS.yours }}>{yours}</strong> · on record:{' '}
          <strong style={{ color: TIMELINE_COLORS.witnessed }}>{witnessed}</strong>
        </p>
      </section>

      <section style={section} aria-labelledby={`${ids.topic}-source`}>
        <h3 id={`${ids.topic}-source`} style={h3}>2. Where it comes from</h3>
        <p style={{ margin: '0 0 6px' }}>{AUDIT_RULE_TEXT}</p>
        <p style={{ margin: '0 0 10px' }}>
          <code style={{ fontSize: 13, padding: '2px 6px', borderRadius: 6, background: 'rgb(0 0 0 / 0.35)' }}>{AUDIT_FORMULA}</code>
        </p>
        <RowsTable rows={ledgerTopicRows} flagged={flagged} caption={`Source rows for ${TOPICS[topic].name} (the Hall uses these).`} />
        <p style={{ margin: '6px 0 0', color: MUTED }}>
          Sum of the rows: {ledgerTopicRows.reduce((sum, row) => sum + row.points, 0)}, kept between 0 and 100: {yours}.
        </p>
      </section>

      <section style={section} aria-labelledby={`${ids.topic}-replay`}>
        <h3 id={`${ids.topic}-replay`} style={h3}>3. Replay the inconsistent copy</h3>
        <p style={{ margin: '0 0 6px' }}>
          The museum also keeps a hurriedly transcribed copy of your ledger: your memories of the future are already starting to fade.
          The desk checks it with this rule: {audit.anomalies.rule}
        </p>
        <p style={{ margin: '0 0 10px' }}>
          {audit.anomalies.flagged.length === 0
            ? 'No row is counted twice.'
            : `${audit.anomalies.flagged.length} row flagged: "${audit.anomalies.flagged[0].itemTitle ?? ''}" moves ${TOPICS[audit.anomalies.flagged[0].topic].name} twice (${signed(audit.anomalies.flagged[0].points)} points each time).`}
        </p>
        <RowsTable rows={copyTopicRows} flagged={flagged} caption={`Rows of the copy for ${TOPICS[topic].name}. Flagged rows are marked "Counted twice" and outlined.`} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          <Figure label={`Original (copy) · ${TOPICS[topic].name}`} value={original} color={FLAG} hint="as transcribed" />
          <Figure label="Estimated after correction" value={corrected} color={TIMELINE_COLORS.yours} hint="duplicate removed" />
          <Figure label="Difference" value={corrected - original} color={MUTED} hint="points (corrected − original)" />
        </div>
        <p style={{ margin: '8px 0 0' }}>
          Overall: original {originalOverall} → corrected {correctedOverall} ({signed(correctedOverall - originalOverall)} points).
          The Hall always shows the real ledger, never the copy, so its numbers do not change whatever you decide here.
        </p>
      </section>

      <section style={section} aria-labelledby={`${ids.topic}-decide`}>
        <h3 id={`${ids.topic}-decide`} style={h3}>4. Decide</h3>
        <form onSubmit={submit} noValidate>
          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 10px' }}>
            <legend style={{ marginBottom: 6 }}>What happens to the copy of {TOPICS[topic].name}?</legend>
            <label style={{ display: 'block' }}>
              <input type="radio" name="decision" value="accepted" checked={decision === 'accepted'} onChange={() => setDecision('accepted')} />{' '}
              Accept the correction ({original} → {corrected})
            </label>
            <label style={{ display: 'block' }}>
              <input type="radio" name="decision" value="pending" checked={decision === 'pending'} onChange={() => setDecision('pending')} />{' '}
              Leave pending review (keep {original}, flagged)
            </label>
          </fieldset>
          {pending.length > 0 ? (
            <p style={{ margin: '0 0 10px' }}>
              <label htmlFor={ids.resolves} style={{ marginRight: 8 }}>Resolves</label>
              <select id={ids.resolves} value={resolves} onChange={(event) => setResolves(event.target.value)} style={field}>
                <option value="">a new review</option>
                {pending.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    pending {topicName(entry.topic)} from {entry.at.replace('T', ' ').slice(0, 19)} UTC
                  </option>
                ))}
              </select>
            </p>
          ) : null}
          <label htmlFor={ids.reason} style={{ display: 'block', marginBottom: 4 }}>Reason (required)</label>
          <textarea
            id={ids.reason}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={2}
            maxLength={400}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? ids.error : undefined}
            style={{ ...field, width: '100%', boxSizing: 'border-box' }}
          />
          {error ? (
            <p id={ids.error} role="alert" style={{ margin: '4px 0 0', color: FLAG }}>{error}</p>
          ) : null}
          <button type="submit" style={{ ...button, marginTop: 10, borderColor: TIMELINE_COLORS.yours }}>Record the decision</button>
          <p role="status" style={{ margin: '6px 0 0', color: MUTED, minHeight: '1.5em' }}>{status}</p>
        </form>
      </section>

      <section style={section} aria-labelledby={`${ids.topic}-log`}>
        <h3 id={`${ids.topic}-log`} style={h3}>Decision log</h3>
        {log.length === 0 ? (
          <p style={{ margin: 0, color: MUTED }}>No decision yet. Entries are kept on this device and are never edited or deleted.</p>
        ) : (
          <ol reversed style={{ margin: 0, paddingLeft: 22 }}>
            {[...log].reverse().map((entry) => (
              <li key={entry.id} style={{ marginBottom: 8 }}>
                <strong>{entry.decision === 'accepted' ? 'Correction accepted' : 'Pending review'}</strong> · {topicName(entry.topic)} · original{' '}
                {entry.original} → corrected {entry.corrected}
                {entry.resolves ? ' · resolves an earlier pending entry' : ''}
                <br />
                <span style={{ color: MUTED }}>
                  <time dateTime={entry.at}>{entry.at.replace('T', ' ').slice(0, 19)} UTC</time> · {entry.reason}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
