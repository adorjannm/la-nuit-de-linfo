'use client';

import type { SensorReading } from '@/domain/types';
import { TEMPERATURE_THRESHOLD_C } from '@/features/challenges/gaia/simulation';
import { ALARM_RED } from './device-unit';

const W = 320;
const H = 120;
const MIN = 10;
const MAX = 45;
const LIMIT = 60;

const y = (v: number) => H - ((v - MIN) / (MAX - MIN)) * H;

/** Temperature sparkline with the threshold line. Decorative: the table beside it is the text alternative. */
export function DeviceChart({ history, accent }: { history: readonly SensorReading[]; accent: string }) {
  const step = W / (LIMIT - 1);
  const offset = LIMIT - history.length;
  const points = history.map((r, i) => `${((offset + i) * step).toFixed(1)},${y(r.temperatureC).toFixed(1)}`).join(' ');
  const last = history[history.length - 1];
  const hot = last ? last.temperatureC >= TEMPERATURE_THRESHOLD_C : false;
  const ty = y(TEMPERATURE_THRESHOLD_C);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-28 w-full" aria-hidden="true" preserveAspectRatio="none">
      <rect x={0} y={0} width={W} height={ty} fill={ALARM_RED} opacity={0.08} />
      <line x1={0} x2={W} y1={ty} y2={ty} stroke={ALARM_RED} strokeDasharray="4 4" strokeWidth={1} />
      <polyline points={points} fill="none" stroke={hot ? ALARM_RED : accent} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
