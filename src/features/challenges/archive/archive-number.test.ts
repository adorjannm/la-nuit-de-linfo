import { describe, expect, it } from 'vitest';
import { GALLERY_IDS, STATIONS } from '@/domain/constants';
import { archiveNumber, isAnomalousArchiveNumber } from './archive-number';

describe('archive numbers', () => {
  it('numbers the Planet stations, with the present plaque misfiled in 1846', () => {
    expect(STATIONS.map((station) => archiveNumber('planet', station))).toEqual([
      '2046.PL.01',
      '1846.PL.02',
      '2046.PL.03',
    ]);
  });

  it('gives every other gallery and station the archive year and its own code', () => {
    const numbers = GALLERY_IDS.flatMap((id) => STATIONS.map((station) => archiveNumber(id, station)));
    expect(new Set(numbers).size).toBe(GALLERY_IDS.length * STATIONS.length);
    expect(numbers.filter((number) => !number.startsWith('2046.'))).toEqual(['1846.PL.02']);
    expect(archiveNumber('essentials', 'future')).toBe('2046.ES.03');
    expect(archiveNumber('human-mind', 'past')).toBe('2046.HM.01');
  });

  it('marks exactly one plaque as anomalous', () => {
    const anomalous = GALLERY_IDS.flatMap((id) =>
      STATIONS.filter((station) => isAnomalousArchiveNumber(id, station)).map((station) => `${id}/${station}`),
    );
    expect(anomalous).toEqual(['planet/present']);
  });
});
