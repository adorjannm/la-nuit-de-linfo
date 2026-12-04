import { describe, expect, it } from 'vitest';
import { ROOM_IDS } from '../contracts';
import {
  MASTER_DB,
  ROOM_SOUND,
  crossfadeGains,
  dbToGain,
  reversedSwell,
  stepPan,
  stepVariation,
  tapEnvelope,
} from './sound-design';

describe('sound design', () => {
  it('describes every room with audible, distinct roots', () => {
    const roots = ROOM_IDS.map((room) => ROOM_SOUND[room].root);
    for (const root of roots) expect(root).toBeGreaterThan(40);
    for (const root of roots) expect(root).toBeLessThan(400);
    expect(new Set(roots.map((root) => root.toFixed(1))).size).toBe(roots.length);
  });

  it('keeps the master gain low', () => {
    expect(dbToGain(MASTER_DB)).toBeCloseTo(0.126, 2);
    expect(dbToGain(0)).toBe(1);
  });

  it('crossfades with constant power', () => {
    for (const t of [0, 0.25, 0.5, 1]) {
      const { out, in: incoming } = crossfadeGains(t);
      expect(out ** 2 + incoming ** 2).toBeCloseTo(1, 6);
    }
    expect(crossfadeGains(-3).in).toBe(0);
    expect(crossfadeGains(9).out).toBeCloseTo(0, 6);
  });

  it('alternates footsteps left and right', () => {
    expect(stepPan(0)).toBeLessThan(0);
    expect(stepPan(1)).toBeGreaterThan(0);
    expect(Math.abs(stepVariation(7) - 1)).toBeLessThanOrEqual(0.1);
  });

  it('shapes envelopes without clicks', () => {
    expect(tapEnvelope(0, 0.01, 0.1)).toBe(0);
    expect(tapEnvelope(0.01, 0.01, 0.1)).toBe(1);
    expect(tapEnvelope(1, 0.01, 0.1)).toBeLessThan(0.01);
  });

  it('swells up then cuts to silence', () => {
    expect(reversedSwell(0)).toBe(0);
    expect(reversedSwell(0.99)).toBeGreaterThan(0.9);
    expect(reversedSwell(1)).toBe(0);
  });
});
