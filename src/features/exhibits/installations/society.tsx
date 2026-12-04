'use client';

import { useEffect, useId, type ComponentType } from 'react';
import { SOCIETY_INDICATOR_IDS, societyIndicators, type SocietyIndicatorId } from '@/content/indicators/society';
import type { ExhibitId } from '@/content/exhibits/society';
import { sources } from '@/content/sources';
import {
  FIGURE_COUNT,
  describeObservation,
  litFigures,
  setHumanity100Selection,
  useHumanity100Selection,
  type ObservationKey,
} from './humanity-100';
import styles from './society.module.css';

/*
 * Society gallery interactives for the shared ExhibitPanel (V2 foundation).
 * "Humanity in 100 People": choose an indicator and a year; 100 figures show how many of every
 * 100 people (or workers, or people of university age) it describes. The same selection lights
 * the central 3D installation in the Society room. Real radio buttons, a live text result,
 * no motion, sourced years. It informs S1–S4 and is never an elimination control.
 */

const OBSERVATIONS: ObservationKey[] = ['historical', 'latest'];

export function HumanityIn100({ initialIndicator }: { initialIndicator?: SocietyIndicatorId }) {
  const selection = useHumanity100Selection();
  const id = useId();
  // An exhibit's panel opens on its own indicator (and turns the room's grid to it); the
  // visitor can then choose any other.
  useEffect(() => {
    if (initialIndicator) setHumanity100Selection({ indicator: initialIndicator });
  }, [initialIndicator]);
  const indicatorId = selection.indicator;
  const indicator = societyIndicators[indicatorId];
  const observation = indicator[selection.observation];
  const lit = litFigures(observation.percent);
  const source = sources[indicator.sourceId];

  return (
    <section className={styles.installation} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className={styles.title}>Humanity in 100 People</h3>
      <p className={styles.lede}>If the world were 100 people, how many would this describe?</p>

      <fieldset className={styles.choices}>
        <legend>Indicator</legend>
        {SOCIETY_INDICATOR_IDS.map((option) => (
          <label key={option} className={styles.choice}>
            <input
              type="radio"
              name={`${id}-indicator`}
              value={option}
              checked={indicatorId === option}
              onChange={() => setHumanity100Selection({ indicator: option })}
            />
            <span>{societyIndicators[option].label}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className={styles.choices}>
        <legend>Year</legend>
        {OBSERVATIONS.map((key) => (
          <label key={key} className={styles.choice}>
            <input
              type="radio"
              name={`${id}-year`}
              value={key}
              checked={selection.observation === key}
              onChange={() => setHumanity100Selection({ observation: key })}
            />
            <span>{indicator[key].year}</span>
          </label>
        ))}
      </fieldset>

      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: FIGURE_COUNT }, (_, index) => (
          <span key={index} className={index < lit ? styles.figureLit : styles.figure} />
        ))}
      </div>

      <p className={styles.result} role="status" aria-live="polite">
        {describeObservation(indicator, selection.observation)}
      </p>
      <p className={styles.definition}>
        <strong>Definition.</strong> {indicator.definition}
        {indicator.note ? ` ${indicator.note}` : ''}
      </p>
      <p className={styles.source}>
        Source:{' '}
        {source ? (
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.publisher}, {source.title}
          </a>
        ) : (
          indicator.sourceId
        )}
        . Observed values, not projections. Each figure stands for one in a hundred.
      </p>
    </section>
  );
}

function forIndicator(indicator: SocietyIndicatorId): ComponentType {
  function SocietyIndicatorInstallation() {
    return <HumanityIn100 initialIndicator={indicator} />;
  }
  SocietyIndicatorInstallation.displayName = `HumanityIn100(${indicator})`;
  return SocietyIndicatorInstallation;
}

/** Rendered under each exhibit's dossier by the shared ExhibitPanel. */
export const societyInstallations: Partial<Record<ExhibitId, ComponentType>> = {
  S1: forIndicator('connectivity'),
  S2: forIndicator('employment'),
  S3: forIndicator('mobility'),
  S4: forIndicator('education'),
};

function CentralInstallation() {
  return <HumanityIn100 />;
}

/**
 * Supporting installations keyed by room exhibit ID (not ExhibitIds): they never count toward
 * gallery completion. TODO(integration): register in the foundation's SUPPORTING_INSTALLATIONS.
 */
export const societySupportingInstallations: Record<string, ComponentType> = {
  'society-humanity-100': CentralInstallation,
};
