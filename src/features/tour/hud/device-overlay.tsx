'use client';

import { useEffect, useRef } from 'react';
import { ROOM_THEMES } from '../theme';
import { useTourStore } from '../state/tour-store';
import { useDeviceStore } from '../device/device-store';
import { DeviceChart } from '../device/device-chart';
import { ALARM_RED } from '../device/device-unit';
import { TEMPERATURE_THRESHOLD_C, formatSimulatedTime } from '@/features/challenges/gaia/simulation';

const ACCENT = ROOM_THEMES.planet.accent;
const TABLE_ROWS = 5;

/** Ctrl+Alt+Lab: GAIA-46's live panel (content of the 'device' overlay). */
export function DeviceOverlay() {
  const closeOverlay = useTourStore((s) => s.closeOverlay);
  const { history, latest, breach, announcement, simulateBreach, reset, watch } = useDeviceStore();
  const root = useRef<HTMLElement>(null);

  useEffect(() => watch(), [watch]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const first = el.querySelector<HTMLElement>('button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeOverlay();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = el.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])');
      if (items.length === 0) return;
      const a = items[0];
      const b = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        b.focus();
      } else if (!e.shiftKey && document.activeElement === b) {
        e.preventDefault();
        a.focus();
      }
    };
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [closeOverlay]);

  const rows = history.slice(-TABLE_ROWS).reverse();
  const color = breach ? ALARM_RED : ACCENT;

  return (
    <section
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby="device-title"
      className="pointer-events-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-black/70 p-5 text-white shadow-2xl backdrop-blur-md"
      style={{ borderColor: breach ? ALARM_RED : undefined }}
    >
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em]" style={{ color: ACCENT }}>
            Ctrl+Alt+Lab · connected device · simulated data
          </p>
          <h2 id="device-title" className="text-2xl font-bold">
            GAIA-46 street climate sensor
          </h2>
        </div>
        <button
          type="button"
          onClick={closeOverlay}
          className="rounded-full border border-white/25 px-3 py-1 text-sm hover:bg-white/10"
        >
          Close
        </button>
      </header>

      <p className="mt-3 text-sm text-white/80">
        Measures air temperature, relative humidity and fine particles (PM2.5). Installed on the
        Planet room&apos;s wall, it stands for the sensors cities place on streets. A museum of human
        achievements needs it because the climate the visitor walks through decides which of those
        achievements survive to 2046: the device keeps the planet&apos;s present in the room.
      </p>
      <p className="mt-1 text-xs text-white/60">
        All readings are simulated (one reading every 1.5 s, 15 simulated minutes each). Not real
        measurements, not health guidance.
      </p>

      <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border border-white/10 p-2" style={{ borderColor: color }}>
          <dt className="text-xs text-white/60">Temperature</dt>
          <dd className="text-3xl font-bold" style={{ color }}>
            {latest.temperatureC.toFixed(1)} °C
          </dd>
        </div>
        <div className="rounded-xl border border-white/10 p-2">
          <dt className="text-xs text-white/60">Humidity</dt>
          <dd className="text-3xl font-bold">{latest.humidityPercent.toFixed(0)} %</dd>
        </div>
        <div className="rounded-xl border border-white/10 p-2">
          <dt className="text-xs text-white/60">PM2.5</dt>
          <dd className="text-3xl font-bold">
            {latest.pm25UgM3.toFixed(1)} <span className="text-sm">µg/m³</span>
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <p className="text-xs text-white/60">
          Temperature, last {history.length} readings. Dashed red line: threshold {TEMPERATURE_THRESHOLD_C} °C.
        </p>
        <DeviceChart history={history} accent={ACCENT} />
      </div>

      <p
        className="mt-3 rounded-lg px-3 py-2 text-sm font-semibold"
        style={{ background: breach ? `${ALARM_RED}33` : 'rgba(255,255,255,0.06)', color: breach ? '#ffd5d2' : undefined }}
      >
        {breach
          ? `ALERT: ${latest.temperatureC.toFixed(1)} °C is at or above the ${TEMPERATURE_THRESHOLD_C} °C heat threshold. The unit on the wall has turned red; in a city this would trigger a heat warning and open cooling spaces.`
          : `Normal: below the ${TEMPERATURE_THRESHOLD_C} °C heat threshold, above which street heat becomes dangerous for vulnerable people.`}
      </p>
      <p className="sr-only" aria-live="assertive">
        {announcement}
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={simulateBreach}
          className="rounded-full px-4 py-2 text-sm font-bold text-white"
          style={{ background: ALARM_RED }}
        >
          Simulate a Threshold Breach
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-full border border-white/25 px-4 py-2 text-sm hover:bg-white/10"
        >
          Reset to normal
        </button>
      </div>

      <table className="mt-4 w-full text-left text-xs">
        <caption className="pb-1 text-left text-white/60">Latest readings (simulated time)</caption>
        <thead>
          <tr className="text-white/60">
            <th scope="col">Time</th>
            <th scope="col">Temp (°C)</th>
            <th scope="col">Humidity (%)</th>
            <th scope="col">PM2.5 (µg/m³)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.timestamp} style={{ color: r.temperatureC >= TEMPERATURE_THRESHOLD_C ? '#ffb3ad' : undefined }}>
              <td>{formatSimulatedTime(r.timestamp)}</td>
              <td>{r.temperatureC.toFixed(1)}</td>
              <td>{r.humidityPercent.toFixed(0)}</td>
              <td>{r.pm25UgM3.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
