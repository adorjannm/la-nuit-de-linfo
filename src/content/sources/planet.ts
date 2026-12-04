import type { Source } from '@/domain/types';

/**
 * Sources for The Planet gallery (D5). One file per gallery avoids merge conflicts
 * between content owners; `src/content/sources/index.ts` merges them.
 * Only primary or reputable institutional sources. Figures quoted in exhibits must
 * appear in the linked document.
 */
export const planetSources: Source[] = [
  {
    id: 'ipcc-ar6-wg3-spm',
    title: 'Climate Change 2022: Mitigation of Climate Change — Summary for Policymakers',
    publisher: 'IPCC Working Group III',
    url: 'https://www.ipcc.ch/report/ar6/wg3/chapter/summary-for-policymakers/',
    published: '2022-04-04',
    accessed: '2026-12-03',
  },
  {
    id: 'irena-costs-2024',
    title: 'Renewable Power Generation Costs in 2024',
    publisher: 'International Renewable Energy Agency (IRENA)',
    url: 'https://www.irena.org/Publications/2025/Jun/Renewable-Power-Generation-Costs-in-2024',
    published: '2025-07',
    accessed: '2026-12-03',
  },
  {
    id: 'iea-renewables-2025',
    title: 'Renewables 2025: Analysis and forecasts to 2030',
    publisher: 'International Energy Agency (IEA)',
    url: 'https://www.iea.org/reports/renewables-2025',
    published: '2025-10',
    accessed: '2026-12-03',
  },
  {
    id: 'iea-global-energy-review-2025-electricity',
    title: 'Global Energy Review 2025 — Electricity',
    publisher: 'International Energy Agency (IEA)',
    url: 'https://www.iea.org/reports/global-energy-review-2025/electricity',
    published: '2025-03',
    accessed: '2026-12-03',
  },
  {
    id: 'irena-cop28-tripling',
    title: 'IRENA Call to Triple Renewables by 2030 Becomes a Key Commitment at COP28',
    publisher: 'International Renewable Energy Agency (IRENA)',
    url: 'https://www.irena.org/News/pressreleases/2023/Dec/IRENA-Call-to-Triple-Renewables-by-2030-Becomes-a-Key-Commitment-at-COP28',
    published: '2023-12',
    accessed: '2026-12-03',
  },
  {
    id: 'iea-nuclear-new-era-2025',
    title: 'The Path to a New Era for Nuclear Energy',
    publisher: 'International Energy Agency (IEA)',
    url: 'https://www.iea.org/reports/the-path-to-a-new-era-for-nuclear-energy',
    published: '2025-01',
    accessed: '2026-12-03',
  },
  {
    id: 'oecd-nea-cop28-nuclear',
    title: 'Countries launch joint declaration to triple nuclear energy capacity by 2050 at COP28',
    publisher: 'OECD Nuclear Energy Agency',
    url: 'https://www.oecd-nea.org/jcms/pl_88702/countries-launch-joint-declaration-to-triple-nuclear-energy-capacity-by-2050-at-cop28',
    published: '2023-12',
    accessed: '2026-12-03',
  },
  {
    id: 'iea-energy-efficiency-2024',
    title: 'Much faster progress on energy efficiency is needed to meet global 2030 goal',
    publisher: 'International Energy Agency (IEA)',
    url: 'https://www.iea.org/news/much-faster-progress-on-energy-efficiency-is-needed-to-meet-global-2030-goal',
    published: '2024-11-07',
    accessed: '2026-12-03',
  },
  {
    id: 'iea-energy-efficiency-2025',
    title: 'Global progress on energy efficiency picks up in 2025',
    publisher: 'International Energy Agency (IEA)',
    url: 'https://www.iea.org/news/global-progress-on-energy-efficiency-picks-up-in-2025',
    published: '2025-11-20',
    accessed: '2026-12-03',
  },
];
