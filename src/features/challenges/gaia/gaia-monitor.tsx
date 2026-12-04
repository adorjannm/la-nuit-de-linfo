'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SensorReading } from '@/domain/types';
import { Button } from '@/components/ui/button';
import {
  HISTORY_LIMIT,
  READINGS_PER_DAY,
  SIMULATED_MINUTES_PER_READING,
  TEMPERATURE_THRESHOLD_C,
  TICK_MS,
  alertStartedAt,
  appendReading,
  createRng,
  formatSimulatedTime,
  initialReading,
  isAboveThreshold,
  minuteOfDay,
  nextReading,
  nextTimestamp,
  type SensorMode,
} from './simulation';

const SEED = 46;
const TABLE_ROWS = 10;
const ALERT_COLOR = '#8a1c12';
const HINT_ID = 'gaia-trigger-hint';

/** Real time one simulated day takes at one reading per tick: "2 min 24 s". */
const DAY_SECONDS = (READINGS_PER_DAY * TICK_MS) / 1000;
const DAY_DURATION = `${Math.floor(DAY_SECONDS / 60)} min ${DAY_SECONDS % 60} s`;

// Chart geometry in SVG units. The width follows the container (1 unit = 1 CSS px), so labels
// keep their size on a phone. Fixed value axes keep the threshold line and the scales still.
const PAD = { top: 10, right: 14, bottom: 10, left: 44 };
/** Under the last chart: a row of simulated times, then a row naming the oldest and latest readings. */
const TIME_AXIS_HEIGHT = 40;
const TIME_ROW_BASELINE = 16;
const END_ROW_BASELINE = 34;
/** Room "Oldest reading" and "Latest reading" need side by side at 12 px (about 78 + 75 px), plus a gap. */
const END_LABELS_ROOM = 176;
/** A time mark every three simulated hours. */
const TIME_MARK_MINUTES = 180;

interface Trend {
  label: string;
  unit: string;
  value: (reading: SensorReading) => number;
  min: number;
  max: number;
  ticks: readonly number[];
  tickSuffix: string;
  height: number;
  threshold?: number;
}

/** One small chart per quantity, sharing the time axis: no dual axis, each panel named in text. */
const TRENDS: readonly Trend[] = [
  {
    label: 'Temperature',
    unit: '°C',
    value: (r) => r.temperatureC,
    min: 10,
    max: 45,
    ticks: [10, 20, 30, 40],
    tickSuffix: '°',
    height: 170,
    threshold: TEMPERATURE_THRESHOLD_C,
  },
  {
    label: 'Relative humidity',
    unit: '%',
    value: (r) => r.humidityPercent,
    min: 0,
    max: 100,
    ticks: [0, 50, 100],
    tickSuffix: '%',
    height: 110,
  },
  {
    label: 'Fine particles (PM2.5)',
    unit: 'µg/m³',
    value: (r) => r.pm25UgM3,
    min: 0,
    max: 40,
    ticks: [0, 20, 40],
    tickSuffix: '',
    height: 110,
  },
];

/** Measures the chart container so the SVG can draw at 1 unit per CSS pixel. */
function useMeasuredWidth(fallback: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (next > 0) setWidth(Math.max(240, next));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

function TrendChart({
  trend,
  history,
  width,
  timeAxis,
}: {
  trend: Trend;
  history: readonly SensorReading[];
  width: number;
  timeAxis: boolean;
}) {
  const height = trend.height + (timeAxis ? TIME_AXIS_HEIGHT : 0);
  const plotBottom = trend.height - PAD.bottom;
  const plotRight = width - PAD.right;
  const x = (i: number) => PAD.left + (i / (HISTORY_LIMIT - 1)) * (plotRight - PAD.left);
  const y = (v: number) =>
    PAD.top +
    (1 - (Math.min(trend.max, Math.max(trend.min, v)) - trend.min) / (trend.max - trend.min)) * (plotBottom - PAD.top);
  const offset = HISTORY_LIMIT - history.length;
  const points = history.map((r, i) => `${x(offset + i).toFixed(1)},${y(trend.value(r)).toFixed(1)}`);
  const last = history.at(-1);
  const lastAlert = last !== undefined && trend.threshold !== undefined && trend.value(last) >= trend.threshold;
  const marks = history.flatMap((r, i) =>
    minuteOfDay(r.timestamp) % TIME_MARK_MINUTES === 0
      ? [{ key: r.timestamp, x: x(offset + i), label: formatSimulatedTime(r.timestamp) }]
      : [],
  );
  // The axis ends name readings, not elapsed time: the span in real time depends on pauses and
  // manual triggers. Until the history is full the line starts part-way across, so "Oldest
  // reading" sits under its first point, once there is room for both labels.
  const oldestX = x(offset);
  const showOldest = history.length > 1 && plotRight - oldestX >= END_LABELS_ROOM;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" aria-hidden="true" focusable="false">
      {trend.ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={plotRight} y1={y(t)} y2={y(t)} className="stroke-line" strokeWidth={1} />
          <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-ink-muted text-[12px]">
            {t}
            {trend.tickSuffix}
          </text>
        </g>
      ))}
      {marks.map((m) => (
        <g key={m.key}>
          <line x1={m.x} x2={m.x} y1={PAD.top} y2={plotBottom} className="stroke-line" strokeWidth={1} strokeDasharray="2 3" />
          {timeAxis && (
            <text
              x={m.x}
              y={trend.height + TIME_ROW_BASELINE}
              textAnchor={m.x > plotRight - 24 ? 'end' : 'middle'}
              className="fill-ink-muted text-[12px] tabular-nums"
            >
              {m.label}
            </text>
          )}
        </g>
      ))}
      {timeAxis && last && (
        <g className="fill-ink-muted text-[12px]">
          {showOldest && (
            <text x={oldestX} y={trend.height + END_ROW_BASELINE} textAnchor="start">
              Oldest reading
            </text>
          )}
          <text x={plotRight} y={trend.height + END_ROW_BASELINE} textAnchor="end">
            Latest reading
          </text>
        </g>
      )}
      {trend.threshold !== undefined && (
        <>
          <line
            x1={PAD.left}
            x2={plotRight}
            y1={y(trend.threshold)}
            y2={y(trend.threshold)}
            stroke={ALERT_COLOR}
            strokeWidth={1.5}
            strokeDasharray="6 4"
          />
          {/* Below the line at the left: normal readings stay under 31 °C and test readings
              sit above the line, so the label stays clear of the newest points. */}
          <text x={PAD.left + 6} y={y(trend.threshold) + 14} fill={ALERT_COLOR} className="text-[12px]">
            Illustrative threshold {trend.threshold} {trend.unit}
          </text>
        </>
      )}
      {points.length > 1 && (
        <polyline
          points={points.join(' ')}
          fill="none"
          className="stroke-forest"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {last && (
        <circle
          cx={x(HISTORY_LIMIT - 1)}
          cy={y(trend.value(last))}
          r={4.5}
          fill={lastAlert ? ALERT_COLOR : 'var(--color-forest)'}
        />
      )}
    </svg>
  );
}

function Metric({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="rounded-[3px] border border-line p-4">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold tabular-nums">
        {value}
        {unit && <span className="ml-1 text-base font-normal text-ink-muted">{unit}</span>}
      </dd>
    </div>
  );
}

/** Readings as text, newest first. The latest-readings table and the full history share it. */
function ReadingsTable({ caption, readings }: { caption: string; readings: readonly SensorReading[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm tabular-nums">
        <caption className="mb-2 text-left font-semibold">{caption}</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="py-2 pr-4">Simulated time</th>
            <th scope="col" className="py-2 pr-4">Temperature (°C)</th>
            <th scope="col" className="py-2 pr-4">Humidity (%)</th>
            <th scope="col" className="py-2 pr-4">PM2.5 (µg/m³)</th>
            <th scope="col" className="py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {readings.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-3 text-ink-muted">
                Waiting for the first reading…
              </td>
            </tr>
          ) : (
            readings.map((r) => (
              <tr key={r.timestamp} className="border-b border-line/60">
                <td className="py-2 pr-4">{formatSimulatedTime(r.timestamp)}</td>
                <td className="py-2 pr-4">{r.temperatureC.toFixed(1)}</td>
                <td className="py-2 pr-4">{r.humidityPercent.toFixed(0)}</td>
                <td className="py-2 pr-4">{r.pm25UgM3.toFixed(1)}</td>
                <td className="py-2">{isAboveThreshold(r) ? 'Above threshold' : 'Normal'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/** Keeps a disabled-looking button focusable, so keyboard focus is not lost when it turns off. */
const OFF_WHEN_ARIA_DISABLED = 'aria-disabled:cursor-not-allowed aria-disabled:opacity-60';

/**
 * GAIA-46 live monitor: simulated readings every 1.5 s while the page is visible, small trend
 * charts with the latest readings and the full history as text, the threshold alert, the
 * « Simuler un dépassement » trigger required by the Ctrl+Alt+Lab brief, reset and pause. All
 * data is simulated in the browser.
 */
export function GaiaMonitor() {
  const [history, setHistory] = useState<SensorReading[]>([]);
  const [mode, setMode] = useState<SensorMode>('normal');
  const [paused, setPaused] = useState(false);
  const historyRef = useRef<SensorReading[]>([]);
  const rngRef = useRef(createRng(SEED));
  const modeRef = useRef<SensorMode>('normal');
  const [chartRef, chartWidth] = useMeasuredWidth(600);

  // The next reading is computed outside the state updater, so the seeded generator advances
  // exactly once per reading, even when React re-runs updaters in development.
  const tick = useCallback(() => {
    const previous = historyRef.current.at(-1);
    const ts = nextTimestamp(previous);
    const reading = nextReading(previous ?? initialReading(ts, modeRef.current), modeRef.current, rngRef.current, ts);
    historyRef.current = appendReading(historyRef.current, reading);
    setHistory(historyRef.current);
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
    if (modeRef.current === next) return;
    modeRef.current = next;
    setMode(next);
    tick(); // the trigger or reset shows on the very next reading, at once, even while paused
  }

  const testing = mode === 'heatwave';
  const latest = history.at(-1);
  const alert = latest ? isAboveThreshold(latest) : false;
  const since = alertStartedAt(history);
  const status = !latest
    ? 'Connecting to the simulated sensor…'
    : alert
      ? `Alert${since === null ? '' : ` since ${formatSimulatedTime(since)}`}: temperature ${latest.temperatureC.toFixed(1)} °C is at or above the illustrative ${TEMPERATURE_THRESHOLD_C} °C threshold.`
      : `Normal: temperature is below the illustrative ${TEMPERATURE_THRESHOLD_C} °C threshold.`;
  // The live region text changes only when the status changes, so it is not announced on every tick.
  const liveStatus = !latest ? '' : alert ? 'Alert: temperature threshold exceeded.' : 'Status normal.';
  const newestFirst = [...history].reverse();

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
        <p className="font-semibold">
          {alert && <span aria-hidden="true">⚠ </span>}
          {status}
        </p>
        {alert && (
          <p className="mt-1 text-sm">
            Simulated automatic response: the bus-stop display beside GAIA-46 points people to the
            nearest shade and cool indoor space, and the square is flagged as a heat hotspot on the
            city’s map.
          </p>
        )}
        <p className="mt-1 text-sm text-ink-muted">
          {testing
            ? 'Exceedance test running: the simulation keeps the temperature above the threshold until you reset it.'
            : `A new reading every ${TICK_MS / 1000} s while this page is visible. Each reading stands for ${SIMULATED_MINUTES_PER_READING} simulated minutes, so a whole simulated day passes in ${DAY_DURATION}.`}
        </p>
        <p role="status" aria-live="polite" className="sr-only">
          {liveStatus}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Metric label="Simulated time" value={latest ? formatSimulatedTime(latest.timestamp) : '—'} />
        <Metric label="Temperature" value={latest ? latest.temperatureC.toFixed(1) : '—'} unit="°C" />
        <Metric label="Relative humidity" value={latest ? latest.humidityPercent.toFixed(0) : '—'} unit="%" />
        <Metric label="Fine particles (PM2.5)" value={latest ? latest.pm25UgM3.toFixed(1) : '—'} unit="µg/m³" />
      </dl>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            lang="fr"
            aria-describedby={HINT_ID}
            aria-disabled={testing}
            className={OFF_WHEN_ARIA_DISABLED}
            onClick={() => switchMode('heatwave')}
          >
            Simuler un dépassement · Simulate a Threshold Breach
          </Button>
          <Button
            variant="secondary"
            aria-disabled={!testing}
            className={OFF_WHEN_ARIA_DISABLED}
            onClick={() => switchMode('normal')}
          >
            Reset to normal
          </Button>
          <Button variant="quiet" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Resume readings' : 'Pause readings'}
          </Button>
        </div>
        <p id={HINT_ID} className="text-sm text-ink-muted">
          Simulate an exceedance: the next reading goes above {TEMPERATURE_THRESHOLD_C} °C at once.
        </p>
      </div>

      <figure>
        <div ref={chartRef} className="space-y-4">
          {TRENDS.map((trend, i) => (
            <div key={trend.label}>
              <p className="text-sm font-semibold">
                {trend.label} <span className="font-normal text-ink-muted">({trend.unit})</span>
              </p>
              <TrendChart trend={trend} history={history} width={chartWidth} timeAxis={i === TRENDS.length - 1} />
            </div>
          ))}
        </div>
        <figcaption className="mt-2 text-sm text-ink-muted">
          Up to the last {HISTORY_LIMIT} simulated readings, {SIMULATED_MINUTES_PER_READING} simulated
          minutes apart, from the oldest reading on the left to the latest on the right. Simulated
          times of day run under the last chart, and the illustrative alert threshold is on the
          temperature chart. The table below lists the latest {TABLE_ROWS} readings, and the full
          history under it lists every reading the charts show.
        </figcaption>
      </figure>

      <div className="space-y-4">
        <ReadingsTable
          caption={`Latest ${TABLE_ROWS} simulated readings (newest first)`}
          readings={newestFirst.slice(0, TABLE_ROWS)}
        />
        {/* Every reading the charts show, so an alert that has left the latest rows stays readable
            as text: the charts are hidden from assistive technology. */}
        <details className="rounded-[3px] border border-line px-4 py-3">
          <summary className="cursor-pointer font-semibold">
            Full history: every reading the charts show (up to {HISTORY_LIMIT})
          </summary>
          <div className="mt-4">
            <ReadingsTable
              caption={`All ${history.length} simulated readings kept (newest first)`}
              readings={newestFirst}
            />
          </div>
        </details>
      </div>

      <p className="text-sm text-ink-muted">
        GAIA-46 does not exist. Every value is generated in your browser from a seeded model of a
        compressed summer day: a daily temperature cycle, humidity that falls as the air warms,
        rush-hour peaks of fine particles, and a bounded random drift on top. The ranges are
        plausible for a city street, but they are not measurements. The {TEMPERATURE_THRESHOLD_C} °C
        threshold is illustrative for this demo and is not health guidance. Nothing is sent or
        stored.
      </p>
    </section>
  );
}
