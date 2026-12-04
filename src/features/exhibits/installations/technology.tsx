'use client';

import { useId, useState, type ComponentType } from 'react';
import type { ExhibitId } from '@/content/exhibits/technology';
import { sources } from '@/content/sources';
import {
  FOOTPRINT_FACTORS,
  REQUEST_STEPS,
  SYNTHETIC_PAIRS,
  THRESHOLD_DEFAULT,
  THRESHOLD_MAX,
  THRESHOLD_MIN,
  THRESHOLD_STEP,
  clampStep,
  describeStep,
  describeThreshold,
  groupErrors,
  verdict,
  type SyntheticPair,
  type Verdict,
} from './technology-models';
import styles from './technology.module.css';

/*
 * Interactive installations for the Technology gallery, rendered by the shared ExhibitPanel
 * below an exhibit's dossier. Rules: real buttons and inputs, a text result for screen readers,
 * no animation that ignores reduced motion, simulated data labelled as simulated, and never a
 * weight, score of the exhibit, recommendation or elimination control.
 */

const footprintSource = sources['google-ai-inference-footprint-2025'];
const coolingSource = sources['iea-energy-and-ai-demand-2025'];
const demographicSource = sources['nist-ir-8280-2019'];

// ── T1 ─────────────────────────────────────────────────────────────────────────────────────

/** T1: step one text request through the Computing Core, then see what it cost. */
export function FollowOneRequest() {
  const [step, setStep] = useState(0);
  const headingId = useId();
  const current = clampStep(step);
  const last = REQUEST_STEPS.length - 1;

  return (
    <section className={styles.installation} aria-labelledby={headingId}>
      <h3 id={headingId} className={styles.heading}>Follow one AI request</h3>
      <p className={styles.lede}>Step a single question through the Computing Core you see in this room.</p>

      <ol className={styles.steps}>
        {REQUEST_STEPS.map((entry, index) => (
          <li
            key={entry.id}
            className={styles.step}
            data-state={index < current ? 'done' : index === current ? 'current' : 'next'}
            aria-current={index === current ? 'step' : undefined}
          >
            <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
            <span className={styles.stepTitle}>{entry.title}</span>
          </li>
        ))}
      </ol>

      <p className={styles.stepText}>{REQUEST_STEPS[current].text}</p>
      <p className="sr-only" aria-live="polite">{describeStep(current)}</p>

      <div className={styles.controls}>
        <button type="button" className={styles.button} onClick={() => setStep(current - 1)} disabled={current === 0}>
          Previous step
        </button>
        {current < last ? (
          <button type="button" className={styles.button} data-primary onClick={() => setStep(current + 1)}>
            Next step
          </button>
        ) : (
          <button type="button" className={styles.button} data-primary onClick={() => setStep(0)}>
            Start again
          </button>
        )}
      </div>

      {current === last && (
        <div className={styles.figure}>
          <p>
            <strong>What one request costs.</strong> Google measured its median Gemini text prompt in May 2025 at
            about <strong>0.24 Wh</strong> of energy and <strong>0.26 mL</strong> of water, counting the data centre’s
            overheads.
          </p>
          <p className={styles.caveat}>
            Self-reported by the provider and not independently verified; text prompts only, so images, video and model
            training cost more. Source: <a href={footprintSource.url}>{footprintSource.publisher}</a>.
          </p>
        </div>
      )}

      <h4 className={styles.subheading}>Why the same request costs more in some places</h4>
      <dl className={styles.factors}>
        {FOOTPRINT_FACTORS.map((entry) => (
          <div key={entry.factor}>
            <dt>{entry.factor}</dt>
            <dd>{entry.text}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.caveat}>
        Cooling alone takes about 7% of the electricity in efficient hyperscale data centres and over 30% in less
        efficient ones. Source: <a href={coolingSource.url}>{coolingSource.publisher}</a>.
      </p>
    </section>
  );
}

// ── T3 ─────────────────────────────────────────────────────────────────────────────────────

const VERDICT_LABEL: Record<Verdict, string> = {
  'correct-match': 'Same person, accepted',
  'correct-reject': 'Different people, rejected',
  'false-match': 'False match',
  'missed-match': 'Missed match',
};

/** A fictional face drawn from a seed: geometry only, never a photograph of anyone. */
function SyntheticFace({ seed }: { seed: number }) {
  // A small deterministic hash turns the seed into face proportions.
  const value = (salt: number) => ((Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453) % 1 + 1) % 1;
  const width = 26 + value(1) * 8;
  const eyeGap = 9 + value(2) * 5;
  const eyeY = 30 + value(3) * 5;
  const mouth = 8 + value(4) * 8;
  const mouthY = 50 + value(5) * 5;
  const tone = 40 + Math.round(value(6) * 35);
  return (
    <svg viewBox="0 0 64 72" className={styles.face} aria-hidden="true" focusable="false">
      <ellipse cx="32" cy="38" rx={width / 1.6} ry="27" fill={`hsl(30 25% ${tone}%)`} />
      <circle cx={32 - eyeGap} cy={eyeY} r="2.2" fill="#10131c" />
      <circle cx={32 + eyeGap} cy={eyeY} r="2.2" fill="#10131c" />
      <path d={`M${32 - mouth / 2} ${mouthY} Q32 ${mouthY + 4} ${32 + mouth / 2} ${mouthY}`} stroke="#10131c" strokeWidth="1.6" fill="none" />
      {/* Landmark points, as a recognition system would measure them. */}
      {[[32 - eyeGap, eyeY], [32 + eyeGap, eyeY], [32, 43], [32 - mouth / 2, mouthY], [32 + mouth / 2, mouthY]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1" fill="#8fb8ff" />
      ))}
    </svg>
  );
}

function PairRow({ pair, threshold }: { pair: SyntheticPair; threshold: number }) {
  const result = verdict(pair, threshold);
  const error = result === 'false-match' || result === 'missed-match';
  return (
    <li className={styles.pair} data-error={error || undefined}>
      <span className={styles.faces}>
        <SyntheticFace seed={pair.faces[0]} />
        <SyntheticFace seed={pair.faces[1]} />
      </span>
      <span className={styles.pairText}>
        <span>{pair.genuine ? 'Same fictional person' : 'Two different fictional people'}</span>
        <span className={styles.meter} aria-hidden="true">
          <span style={{ inlineSize: `${pair.score * 100}%` }} />
          <span className={styles.meterMark} style={{ insetInlineStart: `${threshold * 100}%` }} />
        </span>
        <span>
          Simulated similarity {pair.score.toFixed(2)}: <strong>{VERDICT_LABEL[result]}</strong>
        </span>
      </span>
    </li>
  );
}

/** T3: move one match threshold and watch the two kinds of error move, unequally, per group. */
export function MatchThresholdDemo() {
  const [threshold, setThreshold] = useState(THRESHOLD_DEFAULT);
  const headingId = useId();
  const sliderId = useId();
  const errors = groupErrors(threshold);

  return (
    <section className={styles.installation} aria-labelledby={headingId}>
      <h3 id={headingId} className={styles.heading}>Match threshold</h3>
      <p className={styles.notice}>
        Simulated demonstration. Fictional faces drawn from geometry and invented scores: no camera is used and no
        image or biometric data of yours is collected, stored or sent.
      </p>
      <p className={styles.lede}>
        A face-recognition system turns two faces into a similarity score and calls them “the same person” above a
        threshold. Move it and watch both kinds of error.
      </p>

      <div className={styles.slider}>
        <label htmlFor={sliderId}>Match threshold: <strong>{threshold.toFixed(2)}</strong></label>
        <input
          id={sliderId}
          type="range"
          min={THRESHOLD_MIN}
          max={THRESHOLD_MAX}
          step={THRESHOLD_STEP}
          value={threshold}
          onChange={(event) => setThreshold(Number(event.target.value))}
          aria-valuetext={`${threshold.toFixed(2)}`}
        />
        <span className={styles.sliderEnds} aria-hidden="true"><span>More false matches</span><span>More missed matches</span></span>
      </div>

      <p className="sr-only" aria-live="polite">{describeThreshold(threshold)}</p>

      <div className={styles.groups}>
        {errors.map((row) => (
          <div key={row.group} className={styles.group}>
            <h4 className={styles.subheading}>Simulated group {row.group}</h4>
            <p className={styles.tally}>
              <span><strong>{row.falseMatches}</strong> false {row.falseMatches === 1 ? 'match' : 'matches'}</span>
              <span><strong>{row.missedMatches}</strong> missed {row.missedMatches === 1 ? 'match' : 'matches'}</span>
              <span>of {row.pairs} comparisons</span>
            </p>
            <ul className={styles.pairs}>
              {SYNTHETIC_PAIRS.filter((pair) => pair.group === row.group).map((pair) => (
                <PairRow key={pair.id} pair={pair} threshold={threshold} />
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className={styles.caveat}>
        The scores are invented for teaching. They mirror a pattern NIST measured in real systems: for many algorithms,
        false-match rates differed between demographic groups by factors of 10 to more than 100. Source:{' '}
        <a href={demographicSource.url}>{demographicSource.publisher}</a>.
      </p>
    </section>
  );
}

/** Registered with the shared ExhibitPanel, which renders an exhibit's installation below its dossier. */
export const technologyInstallations: Partial<Record<ExhibitId, ComponentType>> = {
  T1: FollowOneRequest,
  T3: MatchThresholdDemo,
};
