import type { Source } from '@/domain/types';

/**
 * Sources for the Living Together gallery (D6). Same rules as `planet.ts`: only primary or
 * reputable institutional sources, and every figure quoted in an exhibit must appear in
 * the linked document. The comment above each source lists the figures it backs.
 */
export const livingTogetherSources: Source[] = [
  {
    // End of 2018: for the first time more than half of the world online (51.2%, 3.9 billion);
    // active mobile-broadband subscriptions 268 million (2007) to 5.3 billion (2018); 90% of the
    // world within reach of 3G or faster; internet use 2005 to 2018: developed 51.3% to 80.9%,
    // developing 7.7% to 45.3%, Africa 2.1% to 24.4%; households online <20% (2005) to ~60% (2018).
    id: 'itu-ict-estimates-2018',
    title: 'ITU releases 2018 global and regional ICT estimates',
    publisher: 'International Telecommunication Union (ITU)',
    url: 'https://www.itu.int/en/mediacentre/Pages/2018-PR40.aspx',
    published: '2018-12-07',
    accessed: '2026-12-04',
  },
  {
    // Facts and Figures 2026: an estimated 6.3 billion people (76% of the world) online in 2026;
    // 2 billion offline; 93% in high-income vs 32% in low-income countries; 79% of men vs 74% of
    // women; median data-only mobile-broadband price 1.2% of GNI per capita, median price 6.1% in
    // LDCs; 84% of people aged 10 and over own a mobile phone; prior-year estimates are updated.
    id: 'itu-ff2026-press-release',
    title: '6.3 billion people now online, yet digital divides persist',
    publisher: 'International Telecommunication Union (ITU)',
    url: 'https://www.itu.int/en/mediacentre/Pages/PR-2026-11-03-Facts-and-Figures.aspx',
    published: '2026-11-03',
    accessed: '2026-12-04',
  },
  {
    // 82% of urban vs 63% of rural dwellers use the internet (2026); in low-income countries,
    // only one in six rural dwellers (17%) is online.
    id: 'itu-ff2026-urban-rural',
    title: 'Internet use in urban and rural areas',
    publisher: 'International Telecommunication Union (ITU), Facts and Figures 2026',
    url: 'https://www.itu.int/itu-d/reports/statistics/2026/10/13/ff26-internet-use-in-urban-and-rural-areas/',
    accessed: '2026-12-04',
  },
  {
    // 2030 targets for universal and meaningful connectivity, announced in 2022 by the Office of
    // the UN Secretary-General's Envoy on Technology and ITU: everyone aged 15 or older uses the
    // internet, over 70% of them with basic digital skills; entry-level broadband below 2% of
    // monthly gross national income per capita.
    id: 'itu-umc-targets-2030',
    title: 'New UN targets chart path to universal meaningful connectivity',
    publisher: 'International Telecommunication Union (ITU)',
    url: 'https://www.itu.int/en/mediacentre/Pages/PR-2022-04-19-UN-targets-universal-meaningful-connectivity.aspx',
    published: '2022-04-19',
    accessed: '2026-12-04',
  },
  {
    // Out-of-school children rose for the seventh consecutive year, to 273 million; since 2000,
    // primary and secondary enrolment grew by 327 million (30%) and upper secondary completion
    // rose from 37% to 61%.
    id: 'unesco-out-of-school-2026',
    title: 'More children out of school for the 7th year in a row, up to 273 million',
    publisher: 'UNESCO',
    url: 'https://www.unesco.org/en/articles/more-children-out-school-7th-year-row-273-million',
    published: '2026-03-25',
    accessed: '2026-12-04',
  },
  {
    // An estimated 1.3 billion people (16% of the world, 1 in 6) experience significant
    // disability; some die up to 20 years earlier than people without disabilities; disability
    // results from health conditions interacting with environmental and personal factors.
    id: 'who-disability-fact-sheet-2026',
    title: 'Disability',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/disability-and-health',
    published: '2026-12-01',
    accessed: '2026-12-04',
  },
  {
    // World Urbanization Prospects 2025: cities are home to 45% of the world's 8.2 billion people
    // (20% in 1950); two-thirds of global population growth to 2050 projected in cities.
    id: 'undesa-wup-2025',
    title: 'Latest urbanization data reveal world’s most populous cities',
    publisher: 'United Nations Department of Economic and Social Affairs (UN DESA Voice)',
    url: 'https://desapublications.un.org/un-desa-voice/feature/december-2025/latest-urbanization-data-reveal-worlds-most-populous-cities',
    published: '2025-12',
    accessed: '2026-12-04',
  },
  {
    // SDG 11 Global Report 2026: over 1.1 billion people live in informal settlements and slums;
    // disasters affected an average of 123 million people every year between 2015 and 2024.
    id: 'unhabitat-sdg11-report-2026',
    title: 'Delivering Housing and Transforming Slums Is Key to Achieving SDG 11, New UN Report Says',
    publisher: 'UN-Habitat',
    url: 'https://unhabitat.org/media/news/delivering-housing-and-transforming-slums-is-key-to-achieving-sdg-11-new-un-report-says',
    published: '2026-07-09',
    accessed: '2026-12-04',
  },
];
