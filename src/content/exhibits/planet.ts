/**
 * The Planet gallery, "The Earth Observatory" (D5): the four decision-relevant exhibits P1–P4.
 *
 * Rules for this file (project direction V2):
 * - Facts only from the cited sources in `src/content/sources/planet.ts`; every figure below
 *   appears on the linked page (checked 2026-12-04). Conditional consequences say so.
 * - Effects are described in words only, up to 2026. No weights, scores, outcome bands,
 *   2046 scenarios or recommendations: the visitor decides later, in the Decision Chamber.
 * - Three past exhibits (2006–2025) and one present exhibit (2026). Deprioritising a past
 *   exhibit means no further development from 2026 on; it never erases history.
 * - GAIA-46 (Ctrl+Alt+Lab) is not one of the four: it is the P1 installation
 *   (`src/features/exhibits/installations/planet.tsx`) and a sensor mast in the room.
 */

// TODO(integration): import these types from '@/domain/exhibits' once the V2 exhibit
// foundation (feat/d1-v2-exhibit-foundation) merges, and delete this local copy.
export type MuseumGalleryId = 'planet' | 'society' | 'health' | 'technology' | 'culture' | 'exploration';
export type ExhibitId = `${'P' | 'S' | 'H' | 'T' | 'C' | 'E'}${1 | 2 | 3 | 4}`;
/** direct effect | indirect resource-allocation trade-off | conditional risk */
export type ImpactKind = 'direct' | 'resource' | 'conditional';
export interface ExhibitEffect {
  galleryId: MuseumGalleryId;
  kind: ImpactKind;
  text: string;
}
export interface MuseumExhibit {
  id: ExhibitId;
  galleryId: MuseumGalleryId;
  era: 'past' | 'present';
  title: string;
  /** e.g. '2010–2025' for a past exhibit (inside 2006–2025), '2026' for the present one. */
  period: string;
  /** One or two sentences: the plaque, also the room HUD's text alternative. */
  summary: string;
  /** The historical achievement, 2006–2025. */
  past: string;
  /** Capabilities and implications in 2026. */
  present: string;
  positiveEffects: ExhibitEffect[];
  negativeEffects: ExhibitEffect[];
  /** Why a reasonable visitor might retain or deprioritise it. Neutral. */
  compromise: string;
  sourceIds: string[];
  assetIds: string[];
  status: 'outline' | 'published';
}

export const planetExhibits: readonly MuseumExhibit[] = [
  {
    id: 'P1',
    galleryId: 'planet',
    era: 'past',
    title: 'Coal power',
    period: '2006–2025',
    summary:
      'Coal-fired power stations kept the lights on for much of the world, running day and night and following demand. They powered industrial growth, and they released carbon dioxide and polluted the air.',
    past:
      'For two decades coal remained the backbone of electricity in much of the world. Large coal plants can run around the clock and raise or lower their output on demand, which made them a foundation for fast industrial growth, above all in Asia. In 2021 coal was still the largest single source of electricity, at 36% of global generation, and global coal demand reached a record 8,687 million tonnes in 2023, with China alone accounting for over 56% of it.',
    present:
      'In 2026 coal is losing its long lead in electricity, but it is deeply built in. The IEA expected renewables, taken together, to overtake coal-fired generation in 2025. Coal plants in developing economies in Asia are on average less than 15 years old, against more than 40 years in North America, so replacing them early means retiring young infrastructure. Around 8.4 million people work in coal value chains worldwide. In modelled pathways that limit warming to 1.5 °C, global coal use falls by a median of about 95% by 2050 compared with 2019.',
    positiveEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Dispatchable electricity: existing coal plants deliver power on demand and provide peak capacity and load-balancing services, supporting industry and the livelihoods of the people who work in coal value chains.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'planet',
        kind: 'direct',
        text: 'Burning coal releases large amounts of carbon dioxide. In climate pathways that limit warming to 1.5 °C, global coal use falls steeply by 2050.',
      },
      {
        galleryId: 'health',
        kind: 'direct',
        text: 'Coal combustion releases sulphur dioxide and other air pollutants. Outdoor air pollution from all sources was estimated to cause 4.2 million premature deaths worldwide in 2019.',
      },
    ],
    compromise:
      'Keeping coal keeps reliable, familiar power and protects the jobs and regions built around it, especially where young plants still have decades of life. Deprioritising it would ease pressure on the climate and on the air people breathe, but what that means for households and workers depends on whether replacement electricity, grids and support for coal communities are ready in time.',
    sourceIds: [
      'iea-coal-net-zero-2022',
      'iea-coal-2024-demand',
      'iea-electricity-2025-supply',
      'ipcc-ar6-wg3-spm',
      'who-ambient-air-pollution',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'P2',
    galleryId: 'planet',
    era: 'past',
    title: 'Fast fashion',
    period: '2006–2025',
    summary:
      'Fashion learned to sell new clothes in frequent collections at low prices through global supply chains. Production doubled, while each garment was worn less and textile waste grew.',
    past:
      'Fast fashion is a business model built on frequent new collections, low prices and supply chains that span the globe. Over roughly fifteen years, rising demand from a growing middle class led to a doubling of clothing production, and the industry came to employ hundreds of millions of people. Its human cost became visible in 2013, when the Rana Plaza building in Bangladesh, which housed garment factories, collapsed: more than 1,100 people died and more than 2,500 were injured.',
    present:
      "In 2026 clothes are cheap to buy, and the system behind them is under review. In Europe, textile consumption had the fourth highest impact on the environment and climate of all consumption areas in 2020, and the third highest on water and land use. Over twenty years, the use time of clothes fell by 36%, and less than 1% of textile waste is recycled into new fibres for clothing. The EU adopted a Strategy for Sustainable and Circular Textiles in March 2022, whose 2030 vision is that “fast fashion is out of fashion”, and introduced mandatory collection of textiles in 2025. Designing clothes for durability, reuse, repair and recycling is the circular alternative Europe now promotes.",
    positiveEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Affordable, varied clothing for more people, and work: the fashion industry employs hundreds of millions of people, many of them in manufacturing countries.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'planet',
        kind: 'direct',
        text: 'Heavy use of water, land and raw materials, and a growing volume of discarded clothing: about 5 million tonnes a year in the EU alone, around 12 kg per person.',
      },
      {
        galleryId: 'health',
        kind: 'conditional',
        text: 'Where factories are poorly regulated, garment workers face unsafe buildings and working conditions, as the 2013 Rana Plaza collapse showed.',
      },
    ],
    compromise:
      'Keeping fast fashion keeps clothing cheap and keeps millions of jobs in manufacturing countries. Deprioritising it would cut textile waste and resource use, but without affordable alternatives and support for garment workers, people on low incomes and producing regions could bear the cost of the change.',
    sourceIds: [
      'emf-new-textiles-economy',
      'eea-textiles-circular-design-2022',
      'ec-textiles-strategy',
      'ilo-rana-plaza-never-again',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'P3',
    galleryId: 'planet',
    era: 'past',
    title: 'Solar and wind power',
    period: '2010–2025',
    summary:
      'In a single decade, electricity from the sun became 85% cheaper to produce and wind 55% cheaper. Solar and wind became some of the fastest-growing sources of power, and they need land, minerals and careful siting.',
    past:
      'Between 2010 and 2019 the unit costs of solar energy fell by 85% and of wind energy by 55%, while solar deployment grew more than tenfold. Public research funding, demonstration projects and deployment subsidies helped bring costs down and use up. For many countries, new clean power became an economic choice as well as a climate one.',
    present:
      'In 2026 solar and wind lead the growth of the electricity system. The IEA expects global renewable power capacity to double between 2025 and 2030, an increase of about 4,600 GW, with solar PV making up almost 80% of it. Integrating variable power is now the challenge: curtailment, power the grid cannot take, has been rising in markets including China, Germany, Brazil and Chile. The plants also need space and materials: an onshore wind plant requires nine times more mineral resources than a gas-fired plant.',
    positiveEffects: [
      {
        galleryId: 'planet',
        kind: 'direct',
        text: 'Electricity generated without burning fuel, which cuts the greenhouse-gas emissions and the fossil-fuel imports of the power it replaces.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'culture',
        kind: 'conditional',
        text: 'Large wind and solar projects can conflict with valued landscapes, seascapes and heritage sites. UNESCO published guidance in 2023 so that wind projects and World Heritage protection can be planned together; careful site selection and impact assessment reduce such conflicts.',
      },
      {
        galleryId: 'planet',
        kind: 'conditional',
        text: 'Poorly planned plants can harm habitats and wildlife, and building them takes more mined minerals than fossil plants of the same size. Conservation bodies such as the IUCN ask developers to apply the mitigation hierarchy when planning them.',
      },
    ],
    compromise:
      'Keeping solar and wind on their current path speeds up the move to clean electricity. Deprioritising them would ease pressure on some landscapes and on mineral supply, but electricity would decarbonise more slowly unless other low-emission sources grew instead. Much of the tension depends on where and how plants are built, not on the technologies themselves.',
    sourceIds: [
      'ipcc-ar6-wg3-spm',
      'iea-renewables-2025-summary',
      'iea-critical-minerals-2021',
      'unesco-wind-world-heritage-2023',
      'iucn-solar-wind-biodiversity-2021',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'P4',
    galleryId: 'planet',
    era: 'present',
    title: 'Electric mobility',
    period: '2026',
    summary:
      'Lithium-ion batteries made electric cars and buses practical; in 2017 Shenzhen ran the world’s first fully electric bus fleet. In 2026 electric transport is mainstream in many markets, and its batteries depend on mined minerals.',
    past:
      'Lithium-ion batteries first entered the market in 1991, and their inventors received the 2019 Nobel Prize in Chemistry. Between 2010 and 2019 their unit cost fell by 85% while the number of electric vehicles grew more than a hundredfold. By the end of 2017 the Chinese city of Shenzhen had made all 16,359 of its buses electric, the world’s first 100 percent electrified bus fleet, helped by national and local subsidies, leasing from manufacturers and one charging outlet for every three buses.',
    present:
      'In 2026 electric transport is a mass market. More than 17 million electric cars were sold worldwide in 2024, over 20% of all new cars, along with more than 70,000 electric buses, and public chargers passed 5 million. Battery pack prices fell 20% in 2024 to a record-low average of $115 per kilowatt-hour. Building the batteries is the new frontier: a typical electric car needs six times the mineral inputs of a conventional car, and the EU’s Batteries Regulation, in force since August 2023, sets rules for the whole battery life cycle, including recycling.',
    positiveEffects: [
      {
        galleryId: 'planet',
        kind: 'direct',
        text: 'Lower-emission transport, which grows as the electricity that charges the vehicles comes from low-carbon sources.',
      },
      {
        galleryId: 'health',
        kind: 'direct',
        text: 'No exhaust pipe: electric buses and cars remove tailpipe pollution from city streets.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'society',
        kind: 'conditional',
        text: 'Battery minerals must be mined. Where mining is poorly regulated, workers and communities pay: at artisanal cobalt sites in the Democratic Republic of the Congo, child labour remains prominent.',
      },
    ],
    compromise:
      'Keeping electric mobility on its current path cleans city air and cuts transport emissions. Deprioritising it would reduce demand for battery minerals and the social pressure of poorly regulated mining, but transport would rely on fossil fuels for longer. Recycling and responsible sourcing could narrow the gap: by 2040, recycling spent batteries could reduce primary supply needs for key battery minerals by around 10%.',
    sourceIds: [
      'nobel-chemistry-2019',
      'ipcc-ar6-wg3-spm',
      'wri-shenzhen-electric-buses',
      'iea-global-ev-outlook-2025',
      'iea-global-ev-outlook-2025-heavy-duty',
      'iea-global-ev-outlook-2025-charging',
      'bnef-battery-prices-2024',
      'iea-critical-minerals-2021',
      'iea-critical-minerals-2021-responsible',
      'amnesty-cobalt-child-labour-2016',
      'ec-batteries-regulation',
    ],
    assetIds: [],
    status: 'published',
  },
];

/** The room's closing words, shown in its intro and inscribed over the exit. */
export const PLANET_REFLECTION =
  'Humanity has developed powerful ways to transform its planet. But every environmental decision also affects the people, industries and cultures that depend on it.';
