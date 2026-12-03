import type { Gallery } from '@/domain/types';

/**
 * The Planet gallery (D5). Past and present exhibits state only facts found in the
 * cited sources (see `src/content/sources/planet.ts`). Future exhibits are clearly
 * labelled speculative scenarios built on those foundations, not predictions.
 *
 * Exhibit ID convention: `<gallery>-past`, `<gallery>-present`, `<gallery>-future-<a|b|c>`.
 * Assets: none registered yet; `assetIds` are filled once licensed images are verified.
 */
export const FUTURE_LABEL = 'Possible 2046 scenario — not a prediction';

export const planetGallery: Gallery = {
  id: 'planet',
  title: 'The Planet',
  description:
    'How humanity learned to power its civilisation from sunlight, wind and smarter use of energy — and the choices that still lie ahead.',
  curatorIntro:
    'Welcome to The Planet. In this room, the light is real: everything you see is lit by the same sun that, in only a few decades, became one of the cheapest sources of electricity humanity has ever built.',
  theme: {
    accent: '#35483d',
    wall: '#e6ebe2',
    floor: '#8b8f7d',
    text: '#1f2a23',
    lighting: 'daylight',
  },

  past: {
    id: 'planet-past',
    galleryId: 'planet',
    period: 'past',
    yearLabel: '2010–2019',
    title: 'The Rise of Solar Energy',
    summary:
      'In 2010, electricity from solar panels was a costly niche. Within a single decade, the unit cost of solar energy fell by about 85%, according to the IPCC, while wind fell by about 55% and lithium-ion batteries by about 85%. Mass manufacturing, better cells and growing experience turned a laboratory technology into one of the cheapest ways to generate electricity in much of the world.',
    detail:
      'Costs kept falling after 2019. IRENA estimates that the global weighted-average cost of electricity from new utility-scale solar plants was about 4.3 US cents per kilowatt-hour in 2024. These cost figures do not include the extra cost of integrating variable power into electricity grids.',
    whyItMatters:
      'When clean electricity became cheap, the energy transition stopped being only a moral argument and became an economic one. Countries without fossil fuel reserves could now produce their own power.',
    connections:
      'The cost collapse of the 2010s made the record deployment of the 2020s possible — see the present-day exhibit on the global energy transition.',
    sourceIds: ['ipcc-ar6-wg3-spm', 'irena-costs-2024'],
    assetIds: [],
  },

  present: {
    id: 'planet-present',
    galleryId: 'planet',
    period: 'present',
    yearLabel: '2026',
    title: 'The Global Energy Transition',
    summary:
      'In 2024, the world added around 700 GW of renewable power capacity — a new all-time record, according to the IEA. Solar alone accounted for roughly 550 GW. At COP28 in 2023, countries agreed to aim for tripling renewable power capacity and doubling the rate of energy-efficiency improvement by 2030. In 2026, the transition is accelerating, but it is not yet fast enough to meet those goals everywhere.',
    detail:
      'According to IRENA, the tripling goal means growing from around 3,400 GW of renewable capacity in 2023 to over 11,000 GW by 2030. Efficiency is lagging: the IEA estimates global energy intensity improved by only about 1% in 2024 and was on course for about 1.8% in 2025, while the doubling goal means reaching 4% per year by 2030. Figures are the latest published estimates available at the time of writing.',
    whyItMatters:
      'The decisions taken in this decade — on grids, storage, efficiency and finance — will shape the energy system of 2046.',
    connections:
      'Built on the solar cost revolution of the 2010s. Three possible futures branch from here: a renewable transition, a nuclear renaissance, or an energy-efficient civilisation.',
    sourceIds: [
      'iea-renewables-2025',
      'iea-global-energy-review-2025-electricity',
      'irena-cop28-tripling',
      'iea-energy-efficiency-2024',
      'iea-energy-efficiency-2025',
    ],
    assetIds: [],
  },

  future: {
    a: {
      strategyId: 'a',
      exhibit: {
        id: 'planet-future-a',
        galleryId: 'planet',
        period: 'future',
        yearLabel: '2046',
        title: 'The Renewable Grid',
        summary: `${FUTURE_LABEL}. Solar and wind farms, connected by continental grids and backed by large-scale storage, supply most of the world's electricity. Rooftops, car parks and farmland double as power stations, and electricity has become the main way homes and industries use energy.`,
        detail:
          'This exhibit imagines the COP28 tripling goal being met and then exceeded. The objects on display — a grid control panel, a recycled solar cell, a home battery — are illustrations of that pathway, not forecasts.',
        whyItMatters:
          'For ordinary people, cheap clean electricity could mean lower and more stable energy bills and cleaner air in cities.',
        connections:
          'Extends the solar cost revolution (past) and the 2024 deployment record (present).',
        sourceIds: ['ipcc-ar6-wg3-spm', 'iea-renewables-2025', 'irena-cop28-tripling'],
        assetIds: [],
      },
      foundations:
        'Solar and wind costs fell sharply between 2010 and 2019 (IPCC), and renewable capacity additions reached a record in 2024 (IEA).',
      enablingConditions:
        'Massive investment in transmission lines and storage, faster permitting, recycling of panels and batteries, and finance for developing economies.',
      remainingChallenge:
        'Variable sun and wind must be balanced hour by hour; storage, grids and flexible demand have to grow as fast as generation.',
      byInvestment: {
        none: 'This pathway was not prioritised. Renewables still grow on their own economics, but grids and storage lag behind, and fossil plants remain the backbone of the system.',
        limited: 'Renewables grow steadily, yet congested grids leave many solar and wind projects waiting to connect.',
        moderate: 'Renewables provide most new electricity, and regional grids share surplus power across borders.',
        high: 'A continent-spanning renewable grid with abundant storage supplies most of the world’s electricity.',
      },
      letterFragment:
        'You chose to bet on the sun and the wind. In our time, the light that falls on rooftops powers the cities beneath them.',
    },
    b: {
      strategyId: 'b',
      exhibit: {
        id: 'planet-future-b',
        galleryId: 'planet',
        period: 'future',
        yearLabel: '2046',
        title: 'The Nuclear Renaissance',
        summary: `${FUTURE_LABEL}. A new generation of reactors, including small modular designs built in factories, provides steady low-carbon power alongside renewables. Old coal sites are reused to host compact reactors, keeping jobs and grid connections in place.`,
        detail:
          'In 2023, a group of countries declared the aim of tripling nuclear capacity by 2050. The IEA expects the first commercial small modular reactors around 2030, with success depending on bringing costs down. This exhibit imagines those conditions being met.',
        whyItMatters:
          'Constant, low-carbon electricity could make it easier to keep grids stable and to power industries that run day and night.',
        connections:
          'Complements the renewable growth of the present day; competes with it for investment and time.',
        sourceIds: ['oecd-nea-cop28-nuclear', 'iea-nuclear-new-era-2025'],
        assetIds: [],
      },
      foundations:
        'The 2023 COP28 declaration to triple nuclear capacity by 2050, and the IEA’s 2025 analysis of small modular reactors.',
      enablingConditions:
        'Lower construction costs, standardised designs, trained workforce, long-term waste management and public trust.',
      remainingChallenge:
        'Nuclear projects have historically faced cost overruns and long construction times; radioactive waste still needs permanent solutions.',
      byInvestment: {
        none: 'This pathway was not prioritised. Existing reactors keep running, but few new ones are built.',
        limited: 'A handful of demonstration small reactors operate, mostly as pilot projects.',
        moderate: 'Small modular reactors are built in series in several countries and replace some retired coal plants.',
        high: 'Nuclear capacity has grown several-fold, providing a steady low-carbon backbone for the grid.',
      },
      letterFragment:
        'You chose to rekindle the atom. In our time, quiet reactors stand where coal chimneys once smoked.',
    },
    c: {
      strategyId: 'c',
      exhibit: {
        id: 'planet-future-c',
        galleryId: 'planet',
        period: 'future',
        yearLabel: '2046',
        title: 'The Energy-Efficient Civilisation',
        summary: `${FUTURE_LABEL}. Humanity does more with less: well-insulated buildings, heat pumps, efficient motors and smarter cities cut energy demand while living standards keep rising. The cleanest kilowatt-hour is the one that is never needed.`,
        detail:
          'At COP28, countries agreed to aim to double the annual rate of energy-efficiency improvement to about 4% by 2030. The IEA estimates progress was about 1% in 2024. This exhibit imagines that target being reached and sustained.',
        whyItMatters:
          'Efficiency lowers bills for households directly and reduces how much new power generation the world must build.',
        connections:
          'Makes every other pathway cheaper: fewer power plants and grid lines are needed when demand grows more slowly.',
        sourceIds: ['iea-energy-efficiency-2024', 'iea-energy-efficiency-2025', 'irena-cop28-tripling'],
        assetIds: [],
      },
      foundations:
        'The COP28 goal of doubling efficiency improvements by 2030, and IEA tracking of global energy intensity.',
      enablingConditions:
        'Building renovation programmes, efficiency standards for appliances and vehicles, and financing for upfront costs.',
      remainingChallenge:
        'Efficiency gains can be offset by rising consumption, and renovating existing buildings is slow and labour-intensive.',
      byInvestment: {
        none: 'This pathway was not prioritised. Efficiency improves slowly, and energy demand keeps rising almost as fast as clean supply.',
        limited: 'New appliances and cars become more efficient, but old buildings remain hard to heat and cool.',
        moderate: 'Large renovation programmes and heat pumps cut household energy use noticeably.',
        high: 'Energy intensity falls fast enough to meet the doubling goal; demand stabilises while living standards rise.',
      },
      letterFragment:
        'You chose to waste nothing. In our time, homes stay warm in winter and cool in summer using a fraction of the energy they once did.',
    },
  },

  dilemma: {
    prompt: 'How should humanity decarbonise its electricity?',
    options: [
      {
        id: 'a',
        label: 'Renewable transition',
        description: 'Build solar, wind, storage and grids as fast as possible.',
        benefit: 'Uses the cheapest new sources of electricity and can be deployed quickly.',
        tradeoff: 'Needs huge investment in grids and storage to manage variable output.',
      },
      {
        id: 'b',
        label: 'Nuclear renaissance',
        description: 'Invest in a new generation of reactors, including small modular designs.',
        benefit: 'Provides constant low-carbon power regardless of weather.',
        tradeoff: 'Costs and construction times are uncertain, and waste needs long-term management.',
      },
      {
        id: 'c',
        label: 'Energy-efficient civilisation',
        description: 'Cut demand through renovation, efficient technology and smarter cities.',
        benefit: 'Lowers bills directly and reduces how much new generation is needed.',
        tradeoff: 'Slow to deliver in existing buildings and can be offset by rising consumption.',
      },
    ],
  },
};
