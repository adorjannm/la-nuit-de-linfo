import { describe, expect, it } from 'vitest';
import {
  DOOR_START_MS,
  FLOOD_START_MS,
  INTRO_MS,
  LIGHTNING_GAP_MS,
  LIGHTNING_MS,
  introLevels,
  lightningEnvelope,
  nextLightningDelay,
} from './entrance-motion';

describe('introLevels', () => {
  it('starts dark and ends fully lit', () => {
    expect(introLevels(0)).toEqual({ flood: 0, door: 0 });
    expect(introLevels(INTRO_MS)).toEqual({ flood: 1, door: 1 });
    expect(introLevels(INTRO_MS * 10)).toEqual({ flood: 1, door: 1 });
  });

  it('lights the floodlights before the doorway', () => {
    expect(introLevels(FLOOD_START_MS).flood).toBe(0);
    expect(introLevels(DOOR_START_MS).flood).toBeGreaterThan(0.4);
    expect(introLevels(DOOR_START_MS).door).toBe(0);
  });

  it('only ever brightens', () => {
    let previous = introLevels(0);
    for (let ms = 50; ms <= INTRO_MS; ms += 50) {
      const levels = introLevels(ms);
      expect(levels.flood).toBeGreaterThanOrEqual(previous.flood);
      expect(levels.door).toBeGreaterThanOrEqual(previous.door);
      previous = levels;
    }
  });
});

describe('lightningEnvelope', () => {
  it('is dark before and after a strike', () => {
    expect(lightningEnvelope(-1)).toBe(0);
    expect(lightningEnvelope(LIGHTNING_MS)).toBe(0);
    expect(lightningEnvelope(LIGHTNING_MS + 500)).toBe(0);
  });

  it('peaks early and stays within 0..1', () => {
    expect(lightningEnvelope(25)).toBeCloseTo(1, 5);
    for (let ms = 0; ms < LIGHTNING_MS; ms += 5) {
      const level = lightningEnvelope(ms);
      expect(level).toBeGreaterThanOrEqual(0);
      expect(level).toBeLessThanOrEqual(1);
    }
  });

  it('flickers: it dims between strokes, then flares again', () => {
    const dip = lightningEnvelope(160);
    expect(dip).toBeLessThan(0.3);
    expect(lightningEnvelope(355)).toBeGreaterThan(dip * 2);
  });
});

describe('nextLightningDelay', () => {
  it('spans the configured gap and clamps its input', () => {
    expect(nextLightningDelay(0)).toBe(LIGHTNING_GAP_MS.min);
    expect(nextLightningDelay(1)).toBe(LIGHTNING_GAP_MS.max);
    expect(nextLightningDelay(-3)).toBe(LIGHTNING_GAP_MS.min);
    expect(nextLightningDelay(7)).toBe(LIGHTNING_GAP_MS.max);
    expect(nextLightningDelay(0.5)).toBe((LIGHTNING_GAP_MS.min + LIGHTNING_GAP_MS.max) / 2);
  });
});
