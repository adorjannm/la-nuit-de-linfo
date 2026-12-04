import { describe, expect, it } from 'vitest';
import {
  ANTIBIOTIC_SCENARIOS,
  RESEARCH_METHODS,
  THERAPY_STEPS,
  WEARABLE_READINGS,
  describeHeartRate,
  pipelineStagesFor,
  simulatedHeartRate,
} from './health-data';
import { healthInstallations } from './health';

describe('Health installations', () => {
  it('provides one installation for each of H1–H4', () => {
    expect(Object.keys(healthInstallations).sort()).toEqual(['H1', 'H2', 'H3', 'H4']);
  });

  it('places each exhibit on at least one pipeline stage', () => {
    for (const id of ['H1', 'H2', 'H3', 'H4'] as const) expect(pipelineStagesFor(id).length, id).toBeGreaterThan(0);
    expect(pipelineStagesFor('H2')).toEqual(['preclinical']);
  });

  it('sorts antibiotic use into all three categories, keeping necessary treatment distinct', () => {
    const answers = new Set(ANTIBIOTIC_SCENARIOS.map((scenario) => scenario.answer));
    expect([...answers].sort()).toEqual(['restricted', 'routine', 'treatment']);
    const treatment = ANTIBIOTIC_SCENARIOS.find((scenario) => scenario.answer === 'treatment');
    expect(treatment?.explanation).toMatch(/necessary care/);
  });

  it('states what every research method can and cannot show', () => {
    expect(RESEARCH_METHODS.map((method) => method.id)).toContain('animal-study');
    for (const method of RESEARCH_METHODS) {
      expect(method.shows.length, method.id).toBeGreaterThan(0);
      expect(method.limits.length, method.id).toBeGreaterThan(0);
    }
  });

  it('labels every wearable reading as wellness or medical, with a limit', () => {
    expect(WEARABLE_READINGS.filter((reading) => reading.status === 'medical').map((reading) => reading.id)).toEqual(['alerts']);
    for (const reading of WEARABLE_READINGS) expect(reading.limits.length, reading.id).toBeGreaterThan(0);
  });

  it('simulates a plausible, repeatable day of heart rate and describes it in words', () => {
    const day = simulatedHeartRate();
    expect(day).toHaveLength(48);
    expect(simulatedHeartRate()).toEqual(day);
    for (const value of day) {
      expect(value).toBeGreaterThanOrEqual(40);
      expect(value).toBeLessThanOrEqual(190);
    }
    const summary = describeHeartRate(day);
    expect(summary).toMatch(/^Simulated day/);
    expect(summary).toContain(String(Math.min(...day)));
    expect(summary).toContain(String(Math.max(...day)));
  });

  it('walks through a personal therapy from collection to access', () => {
    expect(THERAPY_STEPS.map((step) => step.id)).toEqual(['collect', 'engineer', 'condition', 'infuse', 'access']);
  });
});
