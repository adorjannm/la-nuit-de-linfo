import type { Source } from '@/domain/types';

/**
 * Sources for the Society gallery (S1–S4) and its "Humanity in 100 People" installation.
 * Same rules as `planet.ts`: primary or reputable institutional sources only, and every figure
 * shown in the gallery must appear in the linked page. The comment above each record lists the
 * figures it backs. All pages were read on 2026-12-04; pages that refused automated reading
 * (WHO HQ, WEF, the Council of the EU, UN DESA) are not cited.
 */
export const societySources: Source[] = [
  // --- S1 Social Media -------------------------------------------------------------------------
  {
    // 5.24 billion active social media user identities at the start of 2025, up 4.1% in 12
    // months; identities "may not be perfectly representative of unique individuals"; they
    // equate to more than 60 percent of the global population.
    id: 'datareportal-digital-2025-social',
    title: 'Digital 2025: the state of social media in 2025',
    publisher: 'DataReportal (Kepios), Simon Kemp',
    url: 'https://datareportal.com/reports/digital-2025-sub-section-state-of-social',
    published: '2025-02-05',
    accessed: '2026-12-04',
  },
  {
    // HBSC study, almost 280,000 young people aged 11, 13 and 15 in 44 countries and regions:
    // problematic social media use rose from 7% (2018) to 11% (2022); girls 13% vs boys 9%;
    // heavy but non-problematic users reported stronger peer support and social connections.
    id: 'who-europe-teens-screens-2024',
    title: 'Teens, screens and mental health',
    publisher: 'WHO Regional Office for Europe',
    url: 'https://www.who.int/europe/news-room/25-09-2024-teens--screens-and-mental-health',
    published: '2024-09-25',
    accessed: '2026-12-04',
  },
  {
    // US survey of 1,316 teens aged 13–17 (14 April – 4 May 2022): 80% feel more connected to
    // friends' lives, 71% have a place to show their creative side, 67% have people who can
    // support them through tough times; 38% feel overwhelmed by drama, 23% feel worse about
    // their own life; 32% say the effect on them is mostly positive, 9% mostly negative.
    id: 'pew-teens-social-media-2022',
    title: 'Connection, Creativity and Drama: Teen Life on Social Media in 2022',
    publisher: 'Pew Research Center',
    url: 'https://www.pewresearch.org/internet/2022/11/16/connection-creativity-and-drama-teen-life-on-social-media-in-2022/',
    published: '2022-11-16',
    accessed: '2026-12-04',
  },

  // --- S2 The Gig Economy ----------------------------------------------------------------------
  {
    // World Employment and Social Outlook 2021: digital labour platforms increased five-fold
    // worldwide in the last decade; half of online platform workers earn less than US$2 per
    // hour; challenges include the regularity of work and income and the lack of access to
    // social protection, freedom of association and collective bargaining.
    id: 'ilo-weso-2021-platforms',
    title: 'Rapid growth of digital economy calls for coherent policy response',
    publisher: 'International Labour Organization (ILO)',
    url: 'https://www.ilo.org/resource/news/rapid-growth-digital-economy-calls-coherent-policy-response-0',
    published: '2021-02-23',
    accessed: '2026-12-04',
  },
  {
    // The gig economy accounts for up to 12 percent of the global labor market; social
    // protections for workers in this segment are still lacking.
    id: 'world-bank-online-gig-work-2023',
    title: 'Demand for Online Gig Work Rapidly Rising in Developing Countries',
    publisher: 'The World Bank',
    url: 'https://www.worldbank.org/en/news/press-release/2023/09/07/demand-for-online-gig-work-rapidly-rising-in-developing-countries',
    published: '2023-09-07',
    accessed: '2026-12-04',
  },
  {
    // Directive (EU) 2024/2831 of 23 October 2024 on improving working conditions in platform
    // work. Recital 30: a contractual relationship should be legally presumed to be an
    // employment relationship (when facts indicate control and direction). Recital 33: the
    // presumption should apply only to the period starting from 2 December 2026. Recital 8:
    // people often do not know the reasons for decisions taken or supported by automated systems.
    id: 'eu-platform-work-directive-2024',
    title: 'Directive (EU) 2024/2831 on improving working conditions in platform work',
    publisher: 'Official Journal of the European Union (EUR-Lex)',
    url: 'https://eur-lex.europa.eu/eli/dir/2024/2831/oj',
    published: '2024-11-11',
    accessed: '2026-12-04',
  },

  // --- S3 Affordable Aviation ------------------------------------------------------------------
  {
    // Air transport, passengers carried (world): 2,072,413,898 in 2006; 4,455,690,101 in 2019.
    id: 'world-bank-air-passengers',
    title: 'Air transport, passengers carried (World)',
    publisher: 'The World Bank, World Development Indicators',
    url: 'https://data.worldbank.org/indicator/IS.AIR.PSGR?locations=1W',
    accessed: '2026-12-04',
  },
  {
    // Preliminary statistics: 4.7 billion passengers carried on scheduled services in 2024,
    // 7.9 per cent more than in 2023.
    id: 'icao-annual-report-2024',
    title: 'Annual Report 2024: The World of Air Transport in 2024',
    publisher: 'International Civil Aviation Organization (ICAO)',
    url: 'https://www.icao.int/about-icao/AnnualReport2024/world-air-transport-2024',
    accessed: '2026-12-04',
  },
  {
    // Gössling & Humpe (2020), Global Environmental Change: 11% of the world's population used
    // air transport in 2018, slightly less than 4% on international flights; the most frequent
    // fliers, 1% of the world's population, account for more than half of passenger aviation CO2.
    id: 'lund-gossling-humpe-2020',
    title: 'One percent of the world’s population accounts for more than half of flying emissions',
    publisher: 'Lund University',
    url: 'https://www.lunduniversity.lu.se/article/one-percent-worlds-population-accounts-more-half-flying-emissions',
    published: '2020-11-19',
    accessed: '2026-12-04',
  },
  {
    // Aviation accounted for 2.5% of CO2 emissions from fossil sources and land use in 2019;
    // with non-CO2 effects (mainly contrails), about 3.5% of effective radiative forcing to date
    // (Lee et al.) and around 4% of global warming to date. CC BY.
    id: 'owid-aviation-emissions',
    title: 'What share of global CO₂ emissions come from aviation?',
    publisher: 'Our World in Data, Hannah Ritchie',
    url: 'https://ourworldindata.org/global-aviation-emissions',
    published: '2024-04-08',
    accessed: '2026-12-04',
  },
  {
    // The 41st ICAO Assembly adopted a long-term global aspirational goal of net-zero carbon
    // emissions by 2050 for international aviation; it does not attribute specific obligations
    // to individual States.
    id: 'icao-ltag',
    title: 'Long term global aspirational goal (LTAG) for international aviation',
    publisher: 'International Civil Aviation Organization (ICAO)',
    url: 'https://www.icao.int/environmental-protection/long-term-global-aspirational-goal-ltag-international-aviation',
    accessed: '2026-12-04',
  },

  // --- S4 Digital Education --------------------------------------------------------------------
  {
    // 2 May 2012: Harvard and MIT announce edX, a not-for-profit partnership in online
    // education; its learning platform to be released as open-source software.
    id: 'mit-news-edx-2012',
    title: 'MIT and Harvard announce edX',
    publisher: 'MIT News Office',
    url: 'https://news.mit.edu/2012/mit-harvard-edx-announcement-050212',
    published: '2012-05-02',
    accessed: '2026-12-04',
  },
  {
    // The pandemic affected more than 1.6 billion students and youth globally.
    id: 'unesco-covid-education',
    title: 'Education: From COVID-19 school closures to recovery',
    publisher: 'UNESCO',
    url: 'https://www.unesco.org/en/covid-19/education-response',
    accessed: '2026-12-04',
  },
  {
    // Two thirds of the world's school-age children, 1.3 billion aged 3 to 17, had no internet
    // connection at home; less than 1 in 20 in low-income countries vs nearly 9 in 10 in
    // high-income countries.
    id: 'unicef-itu-home-internet-2020',
    title: 'Two thirds of the world’s school-age children have no internet access at home, new UNICEF-ITU report says',
    publisher: 'UNICEF and ITU',
    url: 'https://www.unicef.org/press-releases/two-thirds-worlds-school-age-children-have-no-internet-access-home-new-unicef-itu',
    published: '2020-12-01',
    accessed: '2026-12-04',
  },
  {
    // GEM Report 2023: online learning left out at least half a billion students during the
    // pandemic; only 16% of countries guarantee data privacy in education by law; rigorous
    // evidence of technology's added value in learning is lacking; 92% of the material in the
    // OER Commons global library is in English.
    id: 'unesco-gem-2023-technology',
    title: 'UNESCO issues urgent call for appropriate use of technology in education',
    publisher: 'UNESCO, Global Education Monitoring Report',
    url: 'https://www.unesco.org/gem-report/en/articles/unesco-issues-urgent-call-appropriate-use-technology-education',
    published: '2023-07-26',
    accessed: '2026-12-04',
  },
  {
    // 40% of the global population does not access education in a language they understand.
    id: 'unesco-language-education-2016',
    title: '40% don’t access education in a language they understand',
    publisher: 'UNESCO, Global Education Monitoring Report',
    url: 'https://www.unesco.org/en/articles/40-dont-access-education-language-they-understand',
    published: '2016-02-19',
    accessed: '2026-12-04',
  },
  {
    // UNESCO guidance (September 2023) proposes setting an age limit for independent
    // conversations with generative AI platforms.
    id: 'unesco-genai-guidance-2023',
    title: 'Guidance for generative AI in education and research',
    publisher: 'UNESCO',
    url: 'https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research',
    published: '2023-09-07',
    accessed: '2026-12-04',
  },

  // --- Humanity in 100 People (World Bank World Development Indicators, world aggregates) -------
  {
    // Individuals using the Internet (% of population), from ITU: 17.2 (2006), 73.6 (2025).
    id: 'world-bank-internet-users',
    title: 'Individuals using the Internet (% of population), World',
    publisher: 'The World Bank, World Development Indicators (ITU data)',
    url: 'https://data.worldbank.org/indicator/IT.NET.USER.ZS?locations=1W',
    accessed: '2026-12-04',
  },
  {
    // Vulnerable employment (% of total employment), modelled ILO estimate: 46.1 (2006),
    // 42.4 (2025). Contributing family workers and own-account workers.
    id: 'world-bank-vulnerable-employment',
    title: 'Vulnerable employment, total (% of total employment) (modeled ILO estimate), World',
    publisher: 'The World Bank, World Development Indicators (ILO data)',
    url: 'https://data.worldbank.org/indicator/SL.EMP.VULN.ZS?locations=1W',
    accessed: '2026-12-04',
  },
  {
    // School enrollment, tertiary (% gross), from UNESCO UIS: 25.7 (2006), 43.6 (2024).
    id: 'world-bank-tertiary-enrolment',
    title: 'School enrollment, tertiary (% gross), World',
    publisher: 'The World Bank, World Development Indicators (UNESCO UIS data)',
    url: 'https://data.worldbank.org/indicator/SE.TER.ENRR?locations=1W',
    accessed: '2026-12-04',
  },
  {
    // International migrant stock (% of population), from the UN Population Division:
    // 2.9 (2005), 3.7 (2024). Includes refugees.
    id: 'world-bank-migrant-stock',
    title: 'International migrant stock (% of population), World',
    publisher: 'The World Bank, World Development Indicators (UN Population Division data)',
    url: 'https://data.worldbank.org/indicator/SM.POP.TOTL.ZS?locations=1W',
    accessed: '2026-12-04',
  },
];
