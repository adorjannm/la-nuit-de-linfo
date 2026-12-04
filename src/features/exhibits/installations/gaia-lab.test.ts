import { describe, expect, it } from 'vitest';
import { SIMULATION_START } from '@/features/challenges/gaia/simulation';
import {
  LAB_HISTORY,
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

function run(lab: LabState, readings: number) {
  let next = lab;
  for (let i = 0; i < readings; i++) next = tickLab(next);
  return next;
}

describe('GAIA-46 air lab', () => {
  it('starts on the first normal reading of the simulated day, below the threshold', () => {
    const lab = createLab();
    expect(lab.mode).toBe('normal');
    expect(lab.history).toHaveLength(1);
    expect(latestReading(lab).timestamp).toBe(SIMULATION_START);
    expect(labAlert(lab)).toBe(false);
  });

  it('is reproducible: the same number of ticks gives the same readings', () => {
    expect(run(createLab(), 30)).toEqual(run(createLab(), 30));
  });

  it('keeps a bounded history', () => {
    expect(run(createLab(), LAB_HISTORY + 15).history).toHaveLength(LAB_HISTORY);
  });

  it('never alerts in normal simulated weather', () => {
    let lab = createLab();
    for (let i = 0; i < 200; i++) {
      lab = tickLab(lab);
      expect(latestReading(lab).temperatureC).toBeLessThan(TEMPERATURE_THRESHOLD_C);
    }
  });

  it('crosses the threshold on the first heatwave reading and announces it once', () => {
    const lab = tickLab(setLabMode(run(createLab(), 4), 'heatwave'));
    expect(labAlert(lab)).toBe(true);
    expect(lab.change).toBe('alert');
    expect(labAlertSince(lab)).toBe(latestReading(lab).timestamp);
    const later = tickLab(lab);
    expect(labAlert(later)).toBe(true);
    expect(later.change).toBeNull();
  });

  it('clears the alert after a reset, with normal weather from the start of the day', () => {
    const heat = run(setLabMode(createLab(), 'heatwave'), 3);
    expect(labAlert(heat)).toBe(true);
    const lab = resetLab();
    expect(lab).toEqual(createLab());
    expect(labAlert(lab)).toBe(false);
  });

  it('leaves a lab unchanged when its mode is set again', () => {
    const lab = run(createLab(), 2);
    expect(setLabMode(lab, 'normal')).toBe(lab);
  });
});
