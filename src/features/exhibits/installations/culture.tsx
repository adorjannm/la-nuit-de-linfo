'use client';

import { useId, useState, type ComponentType } from 'react';
import { assets } from '@/content/assets';
import { CULTURE_REFLECTION, type ExhibitId } from '@/content/exhibits/culture';
import { VOICES_OF_IDENTITY_QUESTION, type CultureSupportingId } from '@/content/exhibits/culture-supporting';
import type { AssetCredit } from '@/domain/types';

/*
 * Interactive parts of the Culture gallery, rendered by the shared ExhibitPanel under an
 * exhibit's dossier (`cultureInstallations`, keyed by ExhibitId) or alone for a supporting
 * installation (`cultureSupportingInstallations`, keyed by room-exhibit ID).
 *
 * TODO(integration): register both maps in src/features/exhibits/installations/index.ts once the
 * V2 exhibit foundation (feat/d1-v2-exhibit-foundation) lands; until then the room shows each
 * installation's plain-text summary only.
 *
 * Rules: real buttons and form controls, text equivalents for everything, no stored answers,
 * no weights, scores, recommendations or elimination controls.
 */

/** Recordings for The Voice of Humanity: audio assets registered under this ID prefix. */
export const VOICE_OF_HUMANITY_PREFIX = 'culture-voice-';

export function voiceRecordings(registry: Readonly<Record<string, AssetCredit>> = assets): AssetCredit[] {
  return Object.values(registry)
    .filter((asset) => asset.kind === 'audio' && asset.id.startsWith(VOICE_OF_HUMANITY_PREFIX))
    .sort((a, b) => a.id.localeCompare(b.id, 'en'));
}

/**
 * The Voice of Humanity: an optional listening post. Audio never plays by itself; each player
 * loads only when asked and carries its transcript and credit as text.
 */
export function VoiceOfHumanity({ recordings = voiceRecordings() }: { recordings?: AssetCredit[] }) {
  if (recordings.length === 0) {
    return (
      <section aria-label="The Voice of Humanity recordings">
        <p>
          No recordings are installed yet. Only openly licensed recordings of languages, oral
          histories and music will be added here, each with a transcript and its credit.
        </p>
      </section>
    );
  }
  return (
    <section aria-label="The Voice of Humanity recordings">
      <p>Listening is optional. Each recording has a transcript below its player.</p>
      <ul>
        {recordings.map((recording) => (
          <li key={recording.id}>
            <figure>
              <figcaption>
                <strong>{recording.title}</strong> — {recording.author},{' '}
                <a href={recording.sourceUrl} rel="noopener noreferrer">{recording.license}</a>
              </figcaption>
              <audio controls preload="none" src={recording.path} />
              <details>
                <summary>Transcript</summary>
                <p>{recording.alt}</p>
              </details>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Voices of Identity: the gallery's closing question. The answer stays in this component's
 * state only: it is never stored, sent or shown anywhere else.
 */
export function VoicesOfIdentity() {
  const fieldId = useId();
  const noteId = useId();
  const [answer, setAnswer] = useState('');
  const [kept, setKept] = useState(false);

  return (
    <section aria-label="Voices of Identity">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (answer.trim()) setKept(true);
        }}
      >
        <label htmlFor={fieldId}>{VOICES_OF_IDENTITY_QUESTION}</label>
        <textarea
          id={fieldId}
          aria-describedby={noteId}
          rows={3}
          maxLength={280}
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value);
            setKept(false);
          }}
        />
        <p id={noteId}>Optional. Your answer stays on this screen: it is not saved or sent.</p>
        <button type="submit" disabled={!answer.trim()}>Hold this thought</button>
      </form>
      <p role="status">{kept ? `You hope the future keeps: ${answer.trim()}` : ''}</p>
      <blockquote>
        <p>{CULTURE_REFLECTION}</p>
      </blockquote>
    </section>
  );
}

/** Interactives for C1–C4. Their dossiers carry the content; no extra interactive yet. */
export const cultureInstallations: Partial<Record<ExhibitId, ComponentType>> = {};

/** Supporting installations, rendered on their own (no dossier, never inspected). */
export const cultureSupportingInstallations: Partial<Record<CultureSupportingId, ComponentType>> = {
  'voice-of-humanity': VoiceOfHumanity,
  'voices-of-identity': VoicesOfIdentity,
};
