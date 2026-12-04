import type { Gallery } from '@/domain/types';
import { FUTURE_LABEL } from './planet';

/**
 * The Essentials gallery (D5): water, soil and food. Past and present exhibits state only
 * facts found in the cited sources (see `src/content/sources/essentials.ts`). Future
 * exhibits are clearly labelled speculative scenarios built on those foundations.
 *
 * Exhibit ID convention: `<gallery>-past`, `<gallery>-present`, `<gallery>-future-<a|b|c>`.
 * Assets: none registered yet; `assetIds` are filled once licensed images are verified.
 */
export const essentialsGallery: Gallery = {
  id: 'essentials',
  title: 'The Essentials',
  description:
    'How humanity learned to grow food with satellites and data — and the choices that will decide whether everyone can eat well on a healthy planet.',
  curatorIntro:
    'Welcome to The Essentials. Everything in this room began in the soil: almost all of the food humanity eats is grown in a thin layer of earth that takes centuries to form.',
  theme: {
    accent: '#56632c',
    wall: '#eef0e1',
    floor: '#7c6a4c',
    text: '#262b17',
    lighting: 'warm',
  },

  past: {
    id: 'essentials-past',
    galleryId: 'essentials',
    period: 'past',
    yearLabel: '2000s–2019',
    title: 'Precision Agriculture Takes the Wheel',
    summary:
      'Satellite positioning moved from space into the tractor cab. Auto-steer and guidance systems track machines in real time, so farmers stop missing strips of their fields or passing over the same ground twice. According to the US Department of Agriculture, adoption grew over two decades until, by 2016–2019, these systems were used on more than half of US acreage planted to corn, soybeans, winter wheat and cotton.',
    detail:
      'Adoption ranged from 54.5% of soybean acres in 2018 to 58.4% of corn acres in 2016 and 64.5% of cotton acres in 2019. Farm size mattered: in 2016, 73% of the largest corn farms used guidance, compared with 10% of the smallest. These are US survey figures; adoption differs widely between countries.',
    whyItMatters:
      'Fewer overlaps mean less fuel, seed, fertiliser and pesticide for the same harvest, and less soil compaction from heavy machinery. Data, not only machines, became a farming tool.',
    connections:
      'Precision tools opened the way to measuring farming’s footprint field by field — see the present-day exhibit on sustainable food production.',
    sourceIds: ['usda-ers-guidance-2023'],
    assetIds: [],
  },

  present: {
    id: 'essentials-present',
    galleryId: 'essentials',
    period: 'present',
    yearLabel: '2026',
    title: 'Feeding the World Sustainably',
    summary:
      'Humanity produces more food than ever, yet about 645 million people faced hunger in 2025 and a healthy diet was out of reach for about 2.7 billion, according to the latest UN estimates. At the same time, the IPCC estimates that the global food system accounts for 21–37% of human-caused greenhouse gas emissions, and agriculture uses about 70% of the world’s freshwater.',
    detail:
      'Part of the harvest never reaches a plate. FAO estimates that 13.3% of food was lost after harvest and before reaching shops in 2023, and the IPCC estimates that 25–30% of all food produced is lost or wasted. Figures are the latest published estimates available at the time of writing and come from different years and methods.',
    whyItMatters:
      'Food sits where hunger, health, water and climate meet. Producing enough is no longer the only question: the challenge is to feed everyone well without exhausting soil, water and the climate.',
    connections:
      'Built on the data-driven farming of the past exhibit. Three possible futures branch from here: precision farming, alternative proteins, or regenerative agriculture.',
    sourceIds: ['fao-sofi-2026', 'ipcc-srccl-spm', 'fao-sdg-1231-food-loss'],
    assetIds: [],
  },

  future: {
    a: {
      strategyId: 'a',
      exhibit: {
        id: 'essentials-future-a',
        galleryId: 'essentials',
        period: 'future',
        yearLabel: '2046',
        title: 'The Precision Farm',
        summary: `${FUTURE_LABEL}. Sensors, satellites and autonomous machines manage every field metre by metre. Water and fertiliser go only where plants need them, and farmers spend more time reading data than driving tractors.`,
        detail:
          'This exhibit extends a trend already measured today: guidance systems already cover more than half of major US crop acreage. The IPCC lists improved fertiliser and crop management among farming practices that support both adaptation and mitigation. The objects on display are illustrations, not forecasts.',
        whyItMatters:
          'Using inputs precisely could lower costs for farmers and reduce fertiliser run-off into rivers and coasts.',
        connections:
          'Extends the precision agriculture of the past exhibit to every stage of farming.',
        sourceIds: ['usda-ers-guidance-2023', 'ipcc-srccl-spm'],
        assetIds: [],
      },
      foundations:
        'Auto-steer and guidance adoption above 50% of major US crop acreage by 2016–2019 (USDA), and IPCC evidence on improved fertiliser and crop management.',
      enablingConditions:
        'Rural broadband, affordable equipment for small and medium farms, open data standards and training for farmers.',
      remainingChallenge:
        'Large farms adopt first: without support, smallholders — who grow much of the world’s food — could be left behind.',
      byInvestment: {
        none: 'This pathway was not prioritised. Precision tools spread only on the largest farms, and most fields are still managed by eye and habit.',
        limited: 'Guidance systems become common in rich countries, but sensors and data services stay too expensive for most small farms.',
        moderate: 'Shared machinery and cooperative data platforms bring precision tools to many medium and small farms.',
        high: 'Almost every field on Earth is mapped and managed precisely; water and fertiliser use per tonne of food falls sharply.',
      },
      letterFragment:
        'You chose to farm with precision. In our time, every drop of water and every gram of fertiliser goes exactly where a plant needs it.',
    },
    b: {
      strategyId: 'b',
      exhibit: {
        id: 'essentials-future-b',
        galleryId: 'essentials',
        period: 'future',
        yearLabel: '2046',
        title: 'The New Proteins',
        summary: `${FUTURE_LABEL}. Plates are fuller of beans, lentils, grains and new protein foods, while meat and milk come from fewer animals raised in low-emission systems. Kitchens and food factories compete to make plant-rich meals cheap and delicious.`,
        detail:
          'FAO estimates that livestock agrifood systems produced about 6.2 billion tonnes of CO₂-equivalent in 2015, around 12% of human-caused emissions, while demand for animal products is projected to rise 20% by 2050. The IPCC estimates the technical mitigation potential of dietary change at 0.7–8 billion tonnes of CO₂-equivalent per year by 2050. This exhibit imagines that potential being used.',
        whyItMatters:
          'The IPCC finds that balanced diets featuring plant-based foods offer major climate opportunities together with significant health benefits.',
        connections:
          'Responds to the emissions and land use measured in the present exhibit; needs less land, which frees space for nature and other pathways.',
        sourceIds: ['fao-livestock-pathways-2023', 'ipcc-srccl-spm'],
        assetIds: [],
      },
      foundations:
        'FAO’s 2023 assessment of livestock emissions, and IPCC findings on the mitigation potential and health co-benefits of balanced, plant-rich diets.',
      enablingConditions:
        'Affordable and tasty alternatives, fair transitions for livestock farmers, food safety rules for new products, and respect for food cultures.',
      remainingChallenge:
        'Diets change slowly and are personal and cultural; for many people, animal-sourced foods remain an important source of nutrients.',
      byInvestment: {
        none: 'This pathway was not prioritised. Demand for animal products keeps rising, and livestock emissions grow with it.',
        limited: 'Plant-rich options become common in cities, but remain more expensive than conventional products elsewhere.',
        moderate: 'Alternative proteins reach price parity in many markets, and livestock systems cut emissions per kilogram of food.',
        high: 'Plant-rich diets become the everyday norm worldwide, freeing large areas of farmland for forests and wild habitats.',
      },
      letterFragment:
        'You chose to change what is on our plates. In our time, a family dinner is rich in plants, and the land that once grew animal feed is turning back into forest.',
    },
    c: {
      strategyId: 'c',
      exhibit: {
        id: 'essentials-future-c',
        galleryId: 'essentials',
        period: 'future',
        yearLabel: '2046',
        title: 'The Living Soil',
        summary: `${FUTURE_LABEL}. Farms are run as ecosystems: cover crops protect the ground all year, crops rotate, trees grow among fields, and soils slowly regain the carbon and life they had lost.`,
        detail:
          'FAO estimates that soils produce 95% of our food and that 33% of the world’s soils are degraded. The IPCC lists increasing soil organic matter and erosion control among cropland practices that help both adaptation and mitigation. This exhibit imagines those practices becoming the norm.',
        whyItMatters:
          'Healthy soils hold more water during droughts, need fewer chemical inputs and keep farmland productive for future generations.',
        connections:
          'Repairs the soils that every other pathway depends on; works alongside precision tools and changing diets.',
        sourceIds: ['fao-world-soil-day-2026', 'ipcc-srccl-spm'],
        assetIds: [],
      },
      foundations:
        'FAO’s assessment that a third of soils are degraded, and IPCC evidence on soil organic matter management and erosion control.',
      enablingConditions:
        'Payments to farmers for soil health, advice and training, long-term land tenure, and reliable ways to measure soil carbon.',
      remainingChallenge:
        'Rebuilding soil takes years, yields can dip during the transition, and soil carbon gains are hard to measure and can be reversed.',
      byInvestment: {
        none: 'This pathway was not prioritised. Soil degradation continues, and some farmland loses its ability to produce food.',
        limited: 'Pioneer farms show that regenerative methods work, but most land is still farmed intensively.',
        moderate: 'Cover crops, rotations and agroforestry spread widely, and degraded soils begin to recover.',
        high: 'Regenerative agriculture becomes standard practice; soils store more carbon and water, and harvests become more stable.',
      },
      letterFragment:
        'You chose to heal the soil. In our time, the fields are dark and alive again, and they hold the rain when droughts come.',
    },
  },

  dilemma: {
    prompt: 'How should humanity secure its food systems?',
    options: [
      {
        id: 'a',
        label: 'Precision farming',
        description: 'Use sensors, satellites and data to grow more with fewer inputs.',
        benefit: 'Cuts waste of water, fertiliser and fuel while keeping yields high.',
        tradeoff: 'Expensive technology can leave small farms behind.',
      },
      {
        id: 'b',
        label: 'Alternative proteins',
        description: 'Shift diets towards plant-rich foods and new protein sources.',
        benefit: 'Has a large potential to cut emissions and land use, with health co-benefits.',
        tradeoff: 'Depends on changing habits and cultures, which is slow and personal.',
      },
      {
        id: 'c',
        label: 'Regenerative agriculture',
        description: 'Restore soils with cover crops, rotations and trees among fields.',
        benefit: 'Builds resilient soils that store carbon and water for the long term.',
        tradeoff: 'Slow to deliver, and yields can fall during the transition.',
      },
    ],
  },
};
