import { describe, expect, it } from 'vitest';
import { GLITCHES, checkReport, foundCount, isLeadUnlocked, leadText } from './glitches';

describe('glitches', () => {
  it('has five anomalies with unique ids and one true statement each', () => {
    expect(GLITCHES).toHaveLength(5);
    expect(new Set(GLITCHES.map((glitch) => glitch.id)).size).toBe(5);
    for (const glitch of GLITCHES) expect(glitch.statements[glitch.answer]).toBeTruthy();
  });

  it('checks reports', () => {
    const glitch = GLITCHES[0];
    expect(checkReport(glitch.id, glitch.answer)).toBe(true);
    expect(checkReport(glitch.id, (glitch.answer + 1) % 3)).toBe(false);
    expect(checkReport('nope', 0)).toBe(false);
  });

  it('unlocks leads once the visitor reached the room', () => {
    const plaque = GLITCHES.find((glitch) => glitch.room === 'planet')!;
    expect(isLeadUnlocked(plaque, { room: 'entrance', waypoint: 'spawn' })).toBe(false);
    expect(isLeadUnlocked(plaque, { room: 'planet', waypoint: 'entry' })).toBe(true);
    expect(isLeadUnlocked(plaque, { room: 'shop', waypoint: 'entry' })).toBe(true);
    expect(leadText(plaque, false)).toBe(plaque.vague);
    expect(leadText(plaque, true)).toBe(plaque.specific);
  });

  it('counts only known glitches', () => {
    expect(foundCount(['lobby-date', 'unknown', 'plaque-2031'])).toBe(2);
  });
});
