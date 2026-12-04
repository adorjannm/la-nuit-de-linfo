import type { Source } from '@/domain/types';

/**
 * Sources for The Essentials gallery (D5). Same rules as `planet.ts`: only primary or
 * reputable institutional sources, and every figure quoted in an exhibit must appear in
 * the linked document. Paragraph references are noted where the source is long.
 */
export const essentialsSources: Source[] = [
  {
    // Auto-steer adoption: >50% of corn, soybean, winter wheat and cotton acres (2016–2019);
    // 54.5% soybeans 2018 … 64.5% cotton 2019; 73% of largest vs 10% of smallest corn farms (2016).
    id: 'usda-ers-guidance-2023',
    title: 'Most Row Crop Acreage Managed Using Auto-steer and Guidance Systems',
    publisher: 'U.S. Department of Agriculture, Economic Research Service (Amber Waves)',
    url: 'https://ers.usda.gov/amber-waves/2023/april/most-row-crop-acreage-managed-using-auto-steer-and-guidance-systems',
    published: '2023-04-03',
    accessed: '2026-12-03',
  },
  {
    // A.1.3 agriculture ~70% of freshwater use; A.1.4 25–30% of food lost or wasted;
    // A.3 food system 21–37% of net anthropogenic GHG emissions; B.6 mitigation potentials
    // (crops/livestock/agroforestry 2.3–9.6, dietary change 0.7–8 GtCO2eq/yr by 2050);
    // B.6.1 soil organic matter, erosion control, fertiliser management; B.6.2 balanced diets.
    id: 'ipcc-srccl-spm',
    title: 'Climate Change and Land: Summary for Policymakers',
    publisher: 'Intergovernmental Panel on Climate Change (IPCC)',
    url: 'https://www.ipcc.ch/srccl/chapter/summary-for-policymakers/',
    published: '2019-08',
    accessed: '2026-12-03',
  },
  {
    // About 645 million people faced hunger in 2025; healthy diets unaffordable for ~2.7 billion.
    id: 'fao-sofi-2026',
    title: 'The State of Food Security and Nutrition in the World 2026',
    publisher: 'FAO, IFAD, UNICEF, WFP and WHO',
    url: 'https://www.fao.org/publications/home/fao-flagship-publications/the-state-of-food-security-and-nutrition-in-the-world',
    published: '2026',
    accessed: '2026-12-03',
  },
  {
    // SDG 12.3.1a: 13.3% of food lost after harvest and before retail in 2023 (13.0% in 2015).
    id: 'fao-sdg-1231-food-loss',
    title: 'SDG Indicator 12.3.1 — Global food losses',
    publisher: 'Food and Agriculture Organization of the United Nations (FAO)',
    url: 'https://www.fao.org/sustainable-development-goals-data-portal/data/indicators/1231-global-food-losses',
    accessed: '2026-12-03',
  },
  {
    // Livestock agrifood systems ~6.2 GtCO2eq/yr in 2015, ~12% of anthropogenic GHG emissions;
    // demand for terrestrial animal products projected to rise 20% by 2050.
    id: 'fao-livestock-pathways-2023',
    title: 'New FAO report maps pathways towards lower livestock emissions',
    publisher: 'Food and Agriculture Organization of the United Nations (FAO)',
    url: 'https://www.fao.org/newsroom/detail/new-fao-report-maps-pathways-towards-lower-livestock-emissions/en',
    published: '2023-12-08',
    accessed: '2026-12-03',
  },
  {
    // Soils produce 95% of our food; globally 33% of soils are degraded.
    id: 'fao-world-soil-day-2026',
    title: 'World Soil Day 2026 — Key Messages',
    publisher: 'Food and Agriculture Organization of the United Nations (FAO)',
    url: 'https://www.fao.org/world-soil-day/key-messages-2026/en',
    published: '2026',
    accessed: '2026-12-03',
  },
];
