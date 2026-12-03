'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SensorReading } from '@/domain/types';
import { Button } from '@/components/ui/button';
import {
  HISTORY_LIMIT,
  TEMPERATURE_THRESHOLD_C,
  TICK_MS,
  appendReading,
  createRng,
  initialReading,
  isAboveThreshold,
  nextReading,
  type SensorMode,
} from './simulation';

const SEED = 46;
const TABLE_ROWS = 10;

// Chart geometry (SVG user units). Fixed temperature axis keeps the threshold line still.
const W = 600;
const H = 220;
const PAD = { top: 12, right: 12, bottom: 28, left: 40 };
const Y_MIN = 10;
const Y_MAX = 45;
const Y_TICKS = [10, 20, 30, 40];

const ALERT_COLOR = '#8a1c12';

const x = (i: number) => PAD.left + (i / (HISTORY_LIMIT - 1)) * (W - PAD.left - PAD.right);
const y = (t: number) =>
  PAD.top + (1 - (Math.min(Y_MAX, Math.max(Y_MIN, t)) - Y_MIN) / (Y_MAX - Y_MIN)) * (H - PAD.top - PAD.bottom);

const time = (ts: number) =>
  new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

function TemperatureChart({ history }: { history: SensorReading[] }) {
  const offset = HISTORY_LIMIT - history.length;
  const points = history.map((r, i) => `${x(offset + i).toFixed(1)},${y(r.temperatureC).toFixed(1)}`);
  const last = history.at(-1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" aria-hidden="true" focusable="false">
      {Y_TICKS.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-line" strokeWidth={1} />
          <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-ink-muted text-[12px]">
            {t}°
          </text>
        </g>
      ))}
      <line
        x1={PAD.left}
        x2={W - PAD.right}
        y1={y(TEMPERATURE_THRESHOLD_C)}
        y2={y(TEMPERATURE_THRESHOLD_C)}
        stroke={ALERT_COLOR}
        strokeWidth={1.5}
        strokeDasharray="6 4"
      />
      <text x={W - PAD.right} y={y(TEMPERATURE_THRESHOLD_C) - 6} textAnchor="end" fill={ALERT_COLOR} className="text-[12px]">
        Illustrative threshold {TEMPERATURE_THRESHOLD_C} °C
      </text>
      {points.length > 1 && (
        <polyline points={points.join(' ')} fill="none" className="stroke-forest" strokeWidth={2.5} strokeLinejoin="round" />
      )}
      {last && (
        <circle
          cx={x(HISTORY_LIMIT - 1)}
          cy={y(last.temperatureC)}
          r={4.5}
          fill={isAboveThreshold(last) ? ALERT_COLOR : 'var(--color-forest)'}
        />
      )}
      <text x={PAD.left} y={H - 8} className="fill-ink-muted text-[12px]">
        ← about 1 minute ago
      </text>
      <text x={W - PAD.right} y={H - 8} textAnchor="end" className="fill-ink-muted text-[12px]">
        now
      </text>
    </svg>
  );
}

function Metric({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-[3px] border border-line p-4">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold tabular-nums">
        {value}
        <span className="ml-1 text-base font-normal text-ink-muted">{unit}</span>
      </dd>
    </div>
  );
}

export function GaiaMonitor() {
  const [history, setHistory] = useState<SensorReading[]>([]);
  const [mode, setMode] = useState<SensorMode>('normal');
  const [paused, setPaused] = useState(false);
  const rngRef = useRef(createRng(SEED));
  const modeRef = useRef<SensorMode>('normal');

  const tick = useCallback(() => {
    const now = Date.now();
    setHistory((prev) => {
      const previous = prev.at(-1);
      // Strictly increasing timestamps keep table row keys unique, even for back-to-back ticks.
      const ts = previous ? Math.max(now, previous.timestamp + 1) : now;
      return appendReading(
        prev,
        nextReading(previous ?? initialReading(ts), modeRef.current, rngRef.current, ts),
      );
    });
  }, []);

  // New readings only while the page is visible and not paused; always cleaned up on unmount.
  useEffect(() => {
    if (paused) return;
    let interval: number | undefined;
    let kickoff: number | undefined;
    const start = () => {
      if (interval !== undefined || document.visibilityState !== 'visible') return;
      kickoff = window.setTimeout(tick, 0);
      interval = window.setInterval(tick, TICK_MS);
    };
    const stop = () => {
      window.clearTimeout(kickoff);
      window.clearInterval(interval);
      interval = undefined;
    };
    const onVisibility = () => (document.visibilityState === 'visible' ? start() : stop());
    start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [paused, tick]);

  function switchMode(next: SensorMode) {
    modeRef.current = next;
    setMode(next);
    tick(); // the effect of a trigger or reset is visible on the very next reading
  }

  const latest = history.at(-1);
  const alert = latest ? isAboveThreshold(latest) : false;
  const status = !latest
    ? 'Connecting to the simulated sensor…'
    : alert
      ? `Alert: temperature ${latest.temperatureC.toFixed(1)} °C is at or above the illustrative ${TEMPERATURE_THRESHOLD_C} °C threshold.`
      : `Normal: temperature is below the illustrative ${TEMPERATURE_THRESHOLD_C} °C threshold.`;
  // The live region text changes only when the status changes, so it is not announced on every tick.
  const liveStatus = !latest ? '' : alert ? 'Alert: temperature threshold exceeded.' : 'Status normal.';
  const rows = history.slice(-TABLE_ROWS).reverse();

  return (
    <section aria-labelledby="gaia-title" className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="gaia-title" className="font-serif text-2xl">
          GAIA-46 · Street sensor, Museum Square
        </h2>
        <p className="rounded-[3px] border border-brass px-3 py-1 text-sm font-semibold uppercase tracking-widest text-brass-deep">
          Simulated data · fictional device
        </p>
      </div>

      <div
        className="rounded-[3px] border-2 p-4"
        style={alert ? { borderColor: ALERT_COLOR, color: ALERT_COLOR } : { borderColor: 'var(--color-forest)' }}
      >
        <p className="font-semibold">{status}</p>
        <p className="mt-1 text-sm text-ink-muted">
          {mode === 'heatwave'
            ? 'Heatwave test running: the simulation is pushing temperatures above the threshold.'
            : 'Readings arrive every 1.5 seconds while this page is visible.'}
        </p>
        <p role="status" aria-live="polite" className="sr-only">
          {liveStatus}
        </p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-3">
        <Metric label="Temperature" value={latest ? latest.temperatureC.toFixed(1) : '—'} unit="°C" />
        <Metric label="Fine particles (PM2.5)" value={latest ? latest.pm25UgM3.toFixed(1) : '—'} unit="µg/m³" />
        <Metric label="Relative humidity" value={latest ? latest.humidityPercent.toFixed(0) : '—'} unit="%" />
      </dl>

      <figure>
        <TemperatureChart history={history} />
        <figcaption className="mt-2 text-sm text-ink-muted">
          Temperature over the last {HISTORY_LIMIT} simulated readings, with the illustrative alert threshold.
          The same data is available in the table below.
        </figcaption>
      </figure>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => switchMode('heatwave')} disabled={mode === 'heatwave'}>
          Trigger heatwave test
        </Button>
        <Button variant="secondary" onClick={() => switchMode('normal')} disabled={mode === 'normal'}>
          Reset to normal
        </Button>
        <Button variant="quiet" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? 'Resume readings' : 'Pause readings'}
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm tabular-nums">
          <caption className="mb-2 text-left font-semibold">
            Latest {TABLE_ROWS} simulated readings (newest first)
          </caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="py-2 pr-4">Time</th>
              <th scope="col" className="py-2 pr-4">Temperature (°C)</th>
              <th scope="col" className="py-2 pr-4">PM2.5 (µg/m³)</th>
              <th scope="col" className="py-2 pr-4">Humidity (%)</th>
              <th scope="col" className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-3 text-ink-muted">
                  Waiting for the first reading…
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.timestamp} className="border-b border-line/60">
                  <td className="py-2 pr-4">{time(r.timestamp)}</td>
                  <td className="py-2 pr-4">{r.temperatureC.toFixed(1)}</td>
                  <td className="py-2 pr-4">{r.pm25UgM3.toFixed(1)}</td>
                  <td className="py-2 pr-4">{r.humidityPercent.toFixed(0)}</td>
                  <td className="py-2">{isAboveThreshold(r) ? 'Above threshold' : 'Normal'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-ink-muted">
        GAIA-46 does not exist: every value is generated in your browser by a seeded random walk
        within plausible ranges for a city street. The {TEMPERATURE_THRESHOLD_C} °C threshold is
        illustrative for this demo and is not health guidance. Nothing is sent or stored.
      </p>
    </section>
  );
}
