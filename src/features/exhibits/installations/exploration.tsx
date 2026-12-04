'use client';

import { useId, useState, type ComponentType } from 'react';
import type { ExhibitId } from '@/content/exhibits/exploration';
import styles from './exploration.module.css';

/*
 * Interactive installations of the Exploration gallery (D6). The shared ExhibitPanel (D1) shows
 * each one under its exhibit's dossier. Rules: real buttons, keyboard operable, a text result in a
 * live region, no motion beyond CSS transitions that respect prefers-reduced-motion, every figure
 * from a cited source, illustrations labelled as such. No weights, scores, recommendations or
 * elimination controls.
 *
 * TODO(integration): register in src/features/exhibits/installations/index.ts once D1's
 * foundation adds it, and import `ExhibitId` from '@/domain/exhibits'.
 */

const number = new Intl.NumberFormat('en-GB');

function Caption({ children }: { children: string }) {
  return <p className={styles.caption}>{children}</p>;
}

/* E1: orbital population at the end of 2024 (ESA), and satellite trails in Hubble images (STScI). */

const TRACKED = 40_000;
const ACTIVE = 11_000;
const PER_DOT = 500;

function OrbitalPopulation() {
  const [view, setView] = useState<'active' | 'tracked'>('active');
  const [year, setYear] = useState<2002 | 2022>(2022);
  const dots = TRACKED / PER_DOT;
  const activeDots = ACTIVE / PER_DOT;
  const trailShare = year === 2002 ? 5 : 10;
  const titleId = useId();

  return (
    <section className={styles.installation} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.title}>Crowded orbit</h3>
      <div className={styles.toggles} role="group" aria-label="Objects to highlight">
        <button type="button" aria-pressed={view === 'active'} onClick={() => setView('active')}>Working satellites</button>
        <button type="button" aria-pressed={view === 'tracked'} onClick={() => setView('tracked')}>Everything tracked</button>
      </div>
      <div className={styles.dots} aria-hidden="true">
        {Array.from({ length: dots }, (_, index) => (
          <span key={index} className={index < activeDots ? styles.dotActive : view === 'tracked' ? styles.dotTracked : styles.dot} />
        ))}
      </div>
      <p className={styles.result} aria-live="polite">
        {view === 'active'
          ? `About ${number.format(ACTIVE)} working satellites were in orbit at the end of 2024.`
          : `About ${number.format(TRACKED)} objects were tracked in orbit at the end of 2024, most of them not working satellites.`}{' '}
        Each square stands for about {PER_DOT} objects. Source: ESA Space Environment Report 2025.
      </p>

      <div className={styles.toggles} role="group" aria-label="Year of Hubble images">
        <button type="button" aria-pressed={year === 2002} onClick={() => setYear(2002)}>2002</button>
        <button type="button" aria-pressed={year === 2022} onClick={() => setYear(2022)}>2022</button>
      </div>
      <div className={styles.bar} aria-hidden="true">
        <span className={styles.barFill} style={{ width: `${trailShare * 4}%` }} />
      </div>
      <p className={styles.result} aria-live="polite">
        In {year}, about {trailShare}% of the exposures taken by one of Hubble’s cameras were crossed by a satellite trail. No Hubble science programme has been affected so far. Source: Space Telescope Science Institute, 2023.
      </p>
    </section>
  );
}

/* E2: the Artemis II journey around the Moon, step by step (NASA). */

const ARTEMIS_STEPS = [
  { label: 'Launch', text: '1 April 2026: Artemis II lifts off from Florida with four astronauts: Reid Wiseman, Victor Glover, Christina Koch and Jeremy Hansen.', point: [70, 118] },
  { label: 'Around the Moon', text: 'At their farthest, the crew are 252,756 miles (about 406,800 km) from Earth, farther than any humans before them.', point: [292, 52] },
  { label: 'Splashdown', text: '10 April 2026: Orion splashes down in the Pacific Ocean. They are the first people to travel to the Moon in more than half a century.', point: [74, 82] },
] as const;

function ArtemisTrajectory() {
  const [step, setStep] = useState(0);
  const current = ARTEMIS_STEPS[step];
  const titleId = useId();
  return (
    <section className={styles.installation} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.title}>Artemis II, around the Moon and back</h3>
      <svg className={styles.figure} viewBox="0 0 340 170" role="img" aria-label="Schematic of a free-return path: out from Earth, around the far side of the Moon and back.">
        <circle cx="70" cy="100" r="26" className={styles.earth} />
        <circle cx="290" cy="80" r="12" className={styles.moon} />
        <path d="M92 112 C 170 150, 250 120, 300 62 C 318 44, 286 40, 276 70 C 250 120, 170 60, 92 88" className={styles.path} />
        <circle cx={current.point[0]} cy={current.point[1]} r="5" className={styles.marker} />
      </svg>
      <Caption>Schematic, not to scale.</Caption>
      <div className={styles.toggles} role="group" aria-label="Mission step">
        {ARTEMIS_STEPS.map((entry, index) => (
          <button key={entry.label} type="button" aria-pressed={step === index} onClick={() => setStep(index)}>
            {entry.label}
          </button>
        ))}
      </div>
      <p className={styles.result} aria-live="polite">{current.text} Source: NASA.</p>
    </section>
  );
}

/* E3: optical view versus radar view of a stormy valley. Illustration, not satellite data. */

function RadarOverlay() {
  const [radar, setRadar] = useState(false);
  const titleId = useId();
  return (
    <section className={styles.installation} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.title}>Seeing through the storm</h3>
      <div className={styles.toggles} role="group" aria-label="Sensor">
        <button type="button" aria-pressed={!radar} onClick={() => setRadar(false)}>Optical view</button>
        <button type="button" aria-pressed={radar} onClick={() => setRadar(true)}>Radar view</button>
      </div>
      <svg className={styles.figure} viewBox="0 0 340 170" role="img" aria-label={radar ? 'Illustrated radar view: a river and a flooded area show through the storm.' : 'Illustrated optical view: thick cloud hides the valley.'}>
        <rect width="340" height="170" className={radar ? styles.radarGround : styles.opticalGround} />
        <path d="M0 96 C 60 70, 110 130, 170 100 S 280 70, 340 92" className={styles.river} />
        {radar ? (
          <ellipse cx="120" cy="112" rx="62" ry="26" className={styles.flood} />
        ) : (
          <g className={styles.clouds}>
            <ellipse cx="80" cy="70" rx="90" ry="44" />
            <ellipse cx="210" cy="96" rx="110" ry="52" />
            <ellipse cx="300" cy="50" rx="70" ry="38" />
          </g>
        )}
      </svg>
      <Caption>Illustration, not satellite data.</Caption>
      <p className={styles.result} aria-live="polite">
        {radar
          ? 'Radar can see through clouds, rain and darkness, which makes it particularly useful for monitoring floods.'
          : 'During a storm, thick cloud hides the ground from cameras that see visible light. Switch to the radar view.'}
      </p>
      <p className={styles.caption}>Source: ESA, Sentinel-1 emergency response.</p>
    </section>
  );
}

/* E4: descend to the Challenger Deep (National Geographic), and how much seafloor is mapped (Seabed 2030). */

const CHALLENGER_DEPTH = 10_898;
const DEPTH_STEP = 2_000;
const MAPPED_PERCENT = 27.3;

function DepthGauge() {
  const [depth, setDepth] = useState(0);
  const titleId = useId();
  const bottom = depth >= CHALLENGER_DEPTH;
  const descend = () => setDepth((value) => Math.min(value + DEPTH_STEP, CHALLENGER_DEPTH));
  return (
    <section className={styles.installation} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.title}>Down to the Challenger Deep</h3>
      <div className={styles.gauge}>
        <div className={styles.column} aria-hidden="true">
          <span className={styles.water} style={{ height: `${(depth / CHALLENGER_DEPTH) * 100}%` }} />
        </div>
        <div className={styles.gaugeControls}>
          <button type="button" onClick={descend} disabled={bottom}>Descend {number.format(DEPTH_STEP)} m</button>
          <button type="button" onClick={() => setDepth(0)} disabled={depth === 0}>Back to the surface</button>
          <p className={styles.result} aria-live="polite">
            {bottom
              ? `${number.format(CHALLENGER_DEPTH)} metres: the depth James Cameron recorded at the Challenger Deep on 26 March 2012. Source: National Geographic.`
              : depth === 0
                ? 'At the surface. Press descend to follow the 2012 dive.'
                : `${number.format(depth)} metres down, still descending.`}
          </p>
        </div>
      </div>
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: 100 }, (_, index) => (
          <span key={index} className={index < Math.round(MAPPED_PERCENT) ? styles.cellMapped : styles.cell} />
        ))}
      </div>
      <p className={styles.result}>
        As of June 2025, {MAPPED_PERCENT}% of the world’s ocean floor had been mapped to modern standards: about one square in four on this grid. Source: Seabed 2030 (The Nippon Foundation).
      </p>
    </section>
  );
}

export const explorationInstallations: Partial<Record<ExhibitId, ComponentType>> = {
  E1: OrbitalPopulation,
  E2: ArtemisTrajectory,
  E3: RadarOverlay,
  E4: DepthGauge,
};
