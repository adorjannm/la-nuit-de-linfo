'use client';

import { useId, useState, type ComponentType } from 'react';
import { healthPipeline, type ExhibitId } from '@/content/exhibits/health';
import {
  ANTIBIOTIC_SCENARIOS,
  ANTIBIOTIC_USE_LABELS,
  DATA_TRAIL,
  RESEARCH_METHODS,
  SIMULATED_SLEEP,
  SIMULATED_STEPS,
  THERAPY_STEPS,
  WEARABLE_READINGS,
  describeHeartRate,
  pipelineStagesFor,
  simulatedHeartRate,
  type AntibioticUse,
  type WearableMetric,
} from './health-data';
import styles from './health.module.css';

/*
 * Interactive installations for the Health gallery, rendered by the shared ExhibitPanel under
 * each exhibit's dossier. Rules: real buttons, keyboard operable, a text result for screen
 * readers, nothing animated beyond CSS transitions that reduced motion switches off, synthetic
 * data labelled, and never a weight, score, recommendation or elimination control.
 */

/** Where the exhibit meets the Research Pipeline: the five stages, with its own highlighted. */
function PipelineStrip({ exhibitId }: { exhibitId: ExhibitId }) {
  const active = new Set(pipelineStagesFor(exhibitId));
  return (
    <figure className={styles.pipeline}>
      <figcaption className={styles.kicker}>On the Research Pipeline</figcaption>
      <ol className={styles.stages}>
        {healthPipeline.stages.map((stage) => {
          const link = stage.links.find((entry) => entry.exhibitId === exhibitId);
          return (
            <li key={stage.id} className={styles.stage} data-active={link ? 'true' : undefined}>
              <span className={styles.stageName}>
                {stage.title}
                {link && <span className="sr-only"> (this exhibit)</span>}
              </span>
              {link && <span className={styles.stageNote}>{link.note}</span>}
            </li>
          );
        })}
      </ol>
      {active.size === 0 && <p className={styles.note}>This exhibit does not sit on a single stage.</p>}
    </figure>
  );
}

/** H1: sort farm situations into necessary treatment, restricted use and routine use. */
function AntibioticSorter() {
  const [answers, setAnswers] = useState<Record<string, AntibioticUse>>({});
  const groupId = useId();
  return (
    <section className={styles.installation} aria-labelledby={`${groupId}-title`}>
      <h3 id={`${groupId}-title`} className={styles.title}>Treatment or routine use?</h3>
      <p className={styles.note}>Sort each situation the way EU rules have treated it since 2022.</p>
      <ol className={styles.cards}>
        {ANTIBIOTIC_SCENARIOS.map((scenario) => {
          const chosen = answers[scenario.id];
          return (
            <li key={scenario.id} className={styles.card}>
              <p id={`${groupId}-${scenario.id}`}>{scenario.text}</p>
              <div className={styles.choices} role="group" aria-labelledby={`${groupId}-${scenario.id}`}>
                {(Object.keys(ANTIBIOTIC_USE_LABELS) as AntibioticUse[]).map((use) => (
                  <button
                    key={use}
                    type="button"
                    className={styles.choice}
                    aria-pressed={chosen === use}
                    onClick={() => setAnswers((previous) => ({ ...previous, [scenario.id]: use }))}
                  >
                    {ANTIBIOTIC_USE_LABELS[use]}
                  </button>
                ))}
              </div>
              <p className={styles.feedback} aria-live="polite">
                {chosen &&
                  `${chosen === scenario.answer ? 'Yes' : `Not quite: this is ${ANTIBIOTIC_USE_LABELS[scenario.answer].toLowerCase()}`}. ${scenario.explanation}`}
              </p>
            </li>
          );
        })}
      </ol>
      <PipelineStrip exhibitId="H1" />
    </section>
  );
}

/** H2: what each research method can show, and what it cannot. */
function ResearchMethods() {
  const [selected, setSelected] = useState(RESEARCH_METHODS[0].id);
  const method = RESEARCH_METHODS.find((entry) => entry.id === selected) ?? RESEARCH_METHODS[0];
  const groupId = useId();
  return (
    <section className={styles.installation} aria-labelledby={`${groupId}-title`}>
      <h3 id={`${groupId}-title`} className={styles.title}>What each method can show</h3>
      <p className={styles.note}>Every method answers some questions and not others. Choose one.</p>
      <div className={styles.choices} role="group" aria-labelledby={`${groupId}-title`}>
        {RESEARCH_METHODS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={styles.choice}
            aria-pressed={entry.id === selected}
            aria-controls={`${groupId}-detail`}
            onClick={() => setSelected(entry.id)}
          >
            {entry.name}
          </button>
        ))}
      </div>
      <dl id={`${groupId}-detail`} className={styles.detail} aria-live="polite">
        <dt>{method.name}</dt>
        <dd className={styles.setting}>{method.setting}</dd>
        <dt>Can show</dt>
        <dd>{method.shows}</dd>
        <dt>Cannot show, or costs</dt>
        <dd>{method.limits}</dd>
      </dl>
      <PipelineStrip exhibitId="H2" />
    </section>
  );
}

const CHART_WIDTH = 320;
const CHART_HEIGHT = 96;

/** A simple line or bar chart drawn in SVG. Hidden from screen readers, which get `summary`. */
function MiniChart({ values, kind }: { values: readonly number[]; kind: 'line' | 'bars' }) {
  const high = Math.max(...values);
  const low = kind === 'line' ? Math.min(...values) - 6 : 0;
  const y = (value: number) => CHART_HEIGHT - 6 - ((value - low) / (high - low)) * (CHART_HEIGHT - 14);
  const step = CHART_WIDTH / Math.max(values.length - (kind === 'line' ? 1 : 0), 1);
  return (
    <svg className={styles.chart} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} aria-hidden="true" focusable="false">
      {kind === 'line' ? (
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          points={values.map((value, index) => `${(index * step).toFixed(1)},${y(value).toFixed(1)}`).join(' ')}
        />
      ) : (
        values.map((value, index) => (
          <rect key={index} x={index * step + step * 0.18} width={step * 0.64} y={y(value)} height={CHART_HEIGHT - 6 - y(value)} rx="2" fill="currentColor" />
        ))
      )}
    </svg>
  );
}

const HEART_RATE = simulatedHeartRate();

function metricView(metric: WearableMetric): { values: readonly number[]; kind: 'line' | 'bars'; summary: string } {
  switch (metric) {
    case 'heart-rate':
      return { values: HEART_RATE, kind: 'line', summary: describeHeartRate(HEART_RATE) };
    case 'activity':
      return {
        values: SIMULATED_STEPS,
        kind: 'bars',
        summary: `Simulated week: between ${Math.min(...SIMULATED_STEPS).toLocaleString('en')} and ${Math.max(...SIMULATED_STEPS).toLocaleString('en')} steps a day, most on Saturday.`,
      };
    case 'sleep': {
      const total = SIMULATED_SLEEP.reduce((sum, entry) => sum + entry.minutes, 0);
      return {
        values: SIMULATED_SLEEP.map((entry) => entry.minutes),
        kind: 'bars',
        summary: `Simulated night: ${Math.floor(total / 60)} hours ${total % 60} minutes in bed, estimated as ${SIMULATED_SLEEP.map((entry) => `${entry.minutes} minutes ${entry.stage.toLowerCase()}`).join(', ')}.`,
      };
    }
    case 'alerts':
      return {
        values: HEART_RATE,
        kind: 'line',
        summary: 'Simulated alert: “Irregular rhythm detected on several readings. This is not a diagnosis; consider talking to a doctor.”',
      };
  }
}

/** H3: a simulated wearable dashboard, with what each reading is and what the data reveals. */
function WearableDashboard() {
  const [metric, setMetric] = useState<WearableMetric>('heart-rate');
  const [showTrail, setShowTrail] = useState(false);
  const reading = WEARABLE_READINGS.find((entry) => entry.id === metric) ?? WEARABLE_READINGS[0];
  const view = metricView(metric);
  const groupId = useId();
  return (
    <section className={styles.installation} aria-labelledby={`${groupId}-title`}>
      <h3 id={`${groupId}-title`} className={styles.title}>A wearable dashboard</h3>
      <p className={styles.simulated}>Simulated data for a fictional wearer, not a real person or device.</p>
      <div className={styles.choices} role="group" aria-labelledby={`${groupId}-title`}>
        {WEARABLE_READINGS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={styles.choice}
            aria-pressed={entry.id === metric}
            aria-controls={`${groupId}-reading`}
            onClick={() => setMetric(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div id={`${groupId}-reading`} className={styles.reading} aria-live="polite">
        <MiniChart values={view.values} kind={view.kind} />
        <p>{view.summary}</p>
        <p>
          <span className={styles.badge} data-status={reading.status}>
            {reading.status === 'medical' ? 'Medical-device feature' : 'Consumer wellness'}
          </span>{' '}
          {reading.statusNote}
        </p>
        <p className={styles.note}>{reading.limits}</p>
      </div>
      <button
        type="button"
        className={styles.choice}
        aria-expanded={showTrail}
        aria-controls={`${groupId}-trail`}
        onClick={() => setShowTrail((open) => !open)}
      >
        What this week of data reveals
      </button>
      <div id={`${groupId}-trail`} hidden={!showTrail} className={styles.detail}>
        <ul className={styles.trail}>
          {DATA_TRAIL.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className={styles.note}>
          In the EU this is “data concerning health”, a special category under the GDPR. In a 2019 US survey, 41% of adults found it
          acceptable for makers to share such data with medical researchers; 35% did not.
        </p>
      </div>
      <PipelineStrip exhibitId="H3" />
    </section>
  );
}

/** H4: how a therapy made from a patient's own cells reaches that patient. */
function TherapyJourney() {
  const [index, setIndex] = useState(0);
  const step = THERAPY_STEPS[index];
  const groupId = useId();
  return (
    <section className={styles.installation} aria-labelledby={`${groupId}-title`}>
      <h3 id={`${groupId}-title`} className={styles.title}>One patient, one dose</h3>
      <ol className={styles.steps} aria-label="Steps">
        {THERAPY_STEPS.map((entry, position) => (
          <li key={entry.id} aria-current={position === index ? 'step' : undefined} className={styles.stepDot}>
            <span className="sr-only">{entry.title}</span>
          </li>
        ))}
      </ol>
      <div className={styles.detail} aria-live="polite">
        <p className={styles.kicker}>
          Step {index + 1} of {THERAPY_STEPS.length}: {step.title}
        </p>
        <p>{step.text}</p>
      </div>
      <div className={styles.choices}>
        <button type="button" className={styles.choice} disabled={index === 0} onClick={() => setIndex((value) => Math.max(0, value - 1))}>
          Previous step
        </button>
        <button
          type="button"
          className={styles.choice}
          disabled={index === THERAPY_STEPS.length - 1}
          onClick={() => setIndex((value) => Math.min(THERAPY_STEPS.length - 1, value + 1))}
        >
          Next step
        </button>
      </div>
      <PipelineStrip exhibitId="H4" />
    </section>
  );
}

// TODO(integration): type the key with ExhibitId from '@/domain/exhibits' when the V2 foundation
// merges; register this map in src/features/exhibits/installations/index.ts (one import line).
export const healthInstallations: Partial<Record<ExhibitId, ComponentType>> = {
  H1: AntibioticSorter,
  H2: ResearchMethods,
  H3: WearableDashboard,
  H4: TherapyJourney,
};
