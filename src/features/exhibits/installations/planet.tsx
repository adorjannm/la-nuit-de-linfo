'use client';

import { useEffect, useState, type ComponentType } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import type { ExhibitId } from '@/content/exhibits/planet';
import { ROUTES } from '@/domain/constants';
import { TICK_MS, formatSimulatedTime } from '@/features/challenges/gaia/simulation';
import {
  TEMPERATURE_THRESHOLD_C,
  createLab,
  labAlert,
  labAlertSince,
  latestReading,
  resetLab,
  setLabMode,
  tickLab,
  type LabState,
} from './gaia-lab';

/*
 * Planet installations (D5). GAIA-46's air lab is the supporting installation of P1 Coal power:
 * a fictional street sensor whose SIMULATED readings show what an air monitor reports and how a
 * threshold alert works. It is not a fifth exhibit and it scores nothing. Real buttons, a text
 * result for screen readers (status changes are announced once, politely), no motion of its
 * own, and the simulation advances only while the page is visible.
 */

const HINT_ID = 'gaia-lab-hint';

function Reading({ label, value, unit, alert = false }: { label: string; value: string; unit: string; alert?: boolean }) {
  return (
    <div className="rounded-[3px] border border-line p-3">
      <dt className="text-xs uppercase tracking-[0.12em] text-ink-muted">{label}</dt>
      <dd className={`mt-1 text-2xl font-semibold tabular-nums ${alert ? 'text-[#b3341f]' : ''}`}>
        {value}
        <span className="ml-1 text-sm font-normal text-ink-muted">{unit}</span>
      </dd>
    </div>
  );
}

export function GaiaAirLab() {
  const [lab, setLab] = useState<LabState>(() => createLab());
  const [notice, setNotice] = useState('');

  // A visible-page-only ticker: a hidden tab neither advances the simulation nor re-renders.
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (timer === null && document.visibilityState === 'visible') {
        timer = setInterval(() => setLab((current) => tickLab(current)), TICK_MS);
      }
    };
    const stop = () => {
      if (timer !== null) clearInterval(timer);
      timer = null;
    };
    const onVisibility = () => (document.visibilityState === 'visible' ? start() : stop());
    start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const reading = latestReading(lab);
  const alert = labAlert(lab);
  const since = labAlertSince(lab);
  const testing = lab.mode === 'heatwave';
  // A threshold crossing is announced once, on the reading that crosses it, never every reading.
  const announcement =
    lab.change === 'alert'
      ? `Alert: simulated temperature at or above ${TEMPERATURE_THRESHOLD_C} °C.`
      : lab.change === 'cleared'
        ? `Alert cleared: simulated temperature back below ${TEMPERATURE_THRESHOLD_C} °C.`
        : notice;

  function simulateHeatwave() {
    // The test shows on the next reading at once, not after the next tick.
    setNotice('');
    setLab((current) => tickLab(setLabMode(current, 'heatwave')));
  }

  function reset() {
    setLab(resetLab());
    setNotice('Lab reset: normal simulated weather from 06:00.');
  }

  return (
    <section aria-labelledby="gaia-lab-title" className="space-y-4">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Supporting lab · Ctrl+Alt+Lab</p>
        <h3 id="gaia-lab-title" className="text-xl font-semibold">
          GAIA-46 air lab
        </h3>
        <p className="mt-1 text-sm">
          <strong>Simulated data from a fictional device.</strong> GAIA-46 is an imagined street sensor. Its readings follow a
          modelled summer day; they are not real measurements. The {TEMPERATURE_THRESHOLD_C} °C alert line is illustrative,
          not health guidance.
        </p>
      </header>

      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Reading label="Temperature" value={reading.temperatureC.toFixed(1)} unit="°C" alert={alert} />
        <Reading label="Humidity" value={reading.humidityPercent.toFixed(0)} unit="%" />
        <Reading label="PM2.5" value={reading.pm25UgM3.toFixed(1)} unit="µg/m³" />
      </dl>

      <p className="text-sm tabular-nums">
        Simulated time {formatSimulatedTime(reading.timestamp)} ·{' '}
        {alert ? (
          <strong className="text-[#b3341f]">
            Alert: above the threshold{since !== null ? ` since ${formatSimulatedTime(since)}` : ''}
          </strong>
        ) : (
          <span>Below the threshold</span>
        )}{' '}
        · {testing ? 'Heatwave test running' : 'Normal simulated weather'}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={simulateHeatwave} disabled={testing} aria-describedby={HINT_ID}>
          Simulate a heatwave
        </Button>
        <Button variant="secondary" onClick={reset}>
          Reset
        </Button>
        <ButtonLink variant="quiet" href={ROUTES.gaia46}>
          Open the full GAIA-46 monitor
        </ButtonLink>
      </div>
      <p id={HINT_ID} className="text-xs text-ink-muted">
        The heatwave test lifts the simulated temperature above the alert line to show how the alert works. Reset returns
        to normal simulated weather.
      </p>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}

/**
 * Installations by exhibit, read by the exhibit panel.
 * TODO(integration): register in `src/features/exhibits/installations/index.ts` once the V2
 * exhibit foundation (feat/d1-v2-exhibit-foundation) merges.
 */
export const planetInstallations: Partial<Record<ExhibitId, ComponentType>> = {
  P1: GaiaAirLab,
};
