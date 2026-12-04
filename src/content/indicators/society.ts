/**
 * Verified observations for the Society gallery's "Humanity in 100 People" installation.
 *
 * Each indicator is one World Bank World Development Indicators series (world aggregate), so the
 * historical and latest values share a definition. Values are as published on 2026-12-04; no
 * value is estimated for 2026 by us. Sources live in `src/content/sources/society.ts`.
 * The installation supports S1–S4; it is never an elimination choice.
 */

export const SOCIETY_INDICATOR_IDS = ['connectivity', 'employment', 'education', 'mobility'] as const;
export type SocietyIndicatorId = (typeof SOCIETY_INDICATOR_IDS)[number];

export interface IndicatorObservation {
  year: number;
  /** Percentage as published, before any rounding for display. */
  percent: number;
}

export interface SocietyIndicator {
  id: SocietyIndicatorId;
  /** Short button label. */
  label: string;
  /** What one lit figure means: "Of every 100 …". */
  base: string;
  /** What a lit figure stands for, completing "N of every 100 <base> <lit>". */
  lit: string;
  definition: string;
  historical: IndicatorObservation;
  latest: IndicatorObservation;
  /** Exhibit this indicator illuminates. */
  exhibitId: 'S1' | 'S2' | 'S3' | 'S4';
  sourceId: string;
  /** Caveat shown with the figures, when the measure needs one. */
  note?: string;
}

export const societyIndicators: Record<SocietyIndicatorId, SocietyIndicator> = {
  connectivity: {
    id: 'connectivity',
    label: 'Connectivity',
    base: 'people',
    lit: 'used the internet',
    definition: 'People who used the internet from any location in the last three months, as a share of the population.',
    historical: { year: 2006, percent: 17.2 },
    latest: { year: 2025, percent: 73.6 },
    exhibitId: 'S1',
    sourceId: 'world-bank-internet-users',
  },
  employment: {
    id: 'employment',
    label: 'Employment',
    base: 'workers',
    lit: 'were in vulnerable employment',
    definition:
      'Own-account workers and contributing family workers, as a share of all employment: work that is less likely to come with formal contracts or social protection.',
    historical: { year: 2006, percent: 46.1 },
    latest: { year: 2025, percent: 42.4 },
    exhibitId: 'S2',
    sourceId: 'world-bank-vulnerable-employment',
    note: 'A modelled ILO estimate. It does not measure platform work on its own.',
  },
  education: {
    id: 'education',
    label: 'Education',
    base: 'people of university age',
    lit: 'were enrolled in tertiary education',
    definition:
      'Total enrolment in tertiary education, regardless of age, compared with the population of the age group that officially corresponds to that level (gross enrolment ratio).',
    historical: { year: 2006, percent: 25.7 },
    latest: { year: 2024, percent: 43.6 },
    exhibitId: 'S4',
    sourceId: 'world-bank-tertiary-enrolment',
    note: 'A gross ratio counts students of any age, so it approximates, rather than counts, the share of an age group.',
  },
  mobility: {
    id: 'mobility',
    label: 'Mobility',
    base: 'people',
    lit: 'lived outside their country of birth',
    definition: 'International migrants, including refugees: people living in a country other than the one where they were born, as a share of the population.',
    historical: { year: 2005, percent: 2.9 },
    latest: { year: 2024, percent: 3.7 },
    exhibitId: 'S3',
    sourceId: 'world-bank-migrant-stock',
  },
};
