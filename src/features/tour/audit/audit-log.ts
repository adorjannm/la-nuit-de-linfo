/**
 * The audit desk's decision log: append-only, kept in localStorage. Nothing is ever edited or
 * deleted; a pending entry is resolved by a later entry that names it in `resolves`.
 */
import { TOPIC_IDS, type TopicId } from '../contracts';

export const AUDIT_LOG_KEY = 'museum2046:tour-audit:v1';

export type AuditDecision = 'accepted' | 'pending';

export interface AuditEntry {
  id: string;
  /** ISO timestamp. */
  at: string;
  /** The topic compared, or 'overall'. */
  topic: TopicId | 'overall';
  /** Result from the inconsistent copy. */
  original: number;
  /** Estimated result after removing the duplicate. */
  corrected: number;
  decision: AuditDecision;
  reason: string;
  /** Id of the pending entry this one settles. */
  resolves?: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function isEntry(value: unknown): value is AuditEntry {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.at === 'string' &&
    (value.topic === 'overall' || TOPIC_IDS.includes(value.topic as TopicId)) &&
    typeof value.original === 'number' &&
    typeof value.corrected === 'number' &&
    (value.decision === 'accepted' || value.decision === 'pending') &&
    typeof value.reason === 'string' &&
    (value.resolves === undefined || typeof value.resolves === 'string')
  );
}

export function parseLog(raw: string | null): AuditEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
  } catch {
    return [];
  }
}

export function readLog(): AuditEntry[] {
  try {
    return parseLog(window.localStorage.getItem(AUDIT_LOG_KEY));
  } catch {
    return [];
  }
}

/** Returns the new log (oldest first). Persisting may fail silently; the log still holds in memory. */
export function appendEntry(log: readonly AuditEntry[], entry: AuditEntry): AuditEntry[] {
  const next = [...log, entry];
  try {
    window.localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the decision stays visible for this session.
  }
  return next;
}

export function makeEntry(
  input: Omit<AuditEntry, 'id' | 'at' | 'reason'> & { reason: string },
  now: Date = new Date(),
): AuditEntry | null {
  const reason = input.reason.trim();
  if (reason.length === 0) return null;
  const at = now.toISOString();
  const id = `audit-${now.getTime().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
  return { ...input, reason, id, at };
}

/** Pending entries that no later entry resolves. */
export function openPending(log: readonly AuditEntry[]): AuditEntry[] {
  const resolved = new Set(log.map((entry) => entry.resolves).filter((id): id is string => id !== undefined));
  return log.filter((entry) => entry.decision === 'pending' && !resolved.has(entry.id));
}
