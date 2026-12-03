import type { Exhibit, FutureScenario, Gallery, StrategyId } from '@/domain/types';

// D3 interaction fixture. D5's reviewed Planet content will replace this at the route.
function futurePreview(
  strategyId: StrategyId,
  title: string,
  summary: string,
  detail: string,
  remainingChallenge: string,
): FutureScenario {
  return {
    strategyId,
    exhibit: {
      id: `planet-preview-2046-${strategyId}`,
      galleryId: 'planet',
      period: 'future',
      yearLabel: '2046',
      title,
      summary,
      detail,
      whyItMatters: 'The choices made about energy infrastructure shape everyday life for decades.',
      connections: 'Revisit the present station to compare how different systems meet demand.',
      sourceIds: [],
      assetIds: [],
    },
    foundations: 'The scenario builds on electricity generation, storage and demand management.',
    enablingConditions: 'Infrastructure, trained workers and long-term investment.',
    remainingChallenge,
    byInvestment: {
      none: 'Existing infrastructure carries the transition.',
      limited: 'A few communities can demonstrate the approach.',
      moderate: 'More regions can connect their projects and share lessons.',
      high: 'Investment supports work across the system, including underserved regions.',
    },
    letterFragment: summary,
  };
}

const past: Exhibit = {
  id: 'planet-preview-solar',
  galleryId: 'planet',
  period: 'past',
  yearLabel: '2006–2025',
  title: 'The rise of solar energy',
  summary: 'A rooftop can become a power source.',
  detail: 'Photovoltaic cells convert light into electricity. Panels can be installed on buildings or grouped together in larger arrays.',
  whyItMatters: 'The places where we generate electricity affect how it reaches the people who use it.',
  connections: 'The next station follows power from its source to the grid.',
  sourceIds: [],
  assetIds: [],
};

const present: Exhibit = {
  id: 'planet-preview-grid',
  galleryId: 'planet',
  period: 'present',
  yearLabel: '2026',
  title: 'An energy system in transition',
  summary: 'A grid has to balance supply and demand as both change throughout the day.',
  detail: 'Transmission can move electricity to where it is needed. Storage and flexible demand can shift when electricity is used.',
  whyItMatters: 'Producing electricity and delivering it reliably are distinct challenges.',
  connections: 'The decision chamber asks where the next investments should go.',
  sourceIds: [],
  assetIds: [],
};

export const planetPreview: Gallery = {
  id: 'planet',
  title: 'The Planet',
  description: 'Follow electricity from the first station to three possible energy futures.',
  theme: {
    accent: '#ab9270',
    wall: '#35483d',
    floor: '#d8cbb7',
    text: '#191c1b',
    lighting: 'daylight',
  },
  past,
  present,
  future: {
    a: futurePreview(
      'a',
      'The renewable grid',
      'Wind, solar and storage form the backbone of this imagined grid.',
      'A coastal town stores electricity when winds are strong. Neighbouring towns share power through regional connections.',
      'Keeping power available through longer periods of low wind and sunlight.',
    ),
    b: futurePreview(
      'b',
      'A nuclear renaissance',
      'A regional grid pairs nuclear generation with renewable electricity.',
      'A district uses a steady electricity supply for transport and heating. Local wind and solar provide more power when conditions allow.',
      'Financing and building projects while maintaining oversight and long-term waste management.',
    ),
    c: futurePreview(
      'c',
      'The efficient city',
      'The city makes reducing energy demand a priority.',
      'Warmer homes use less energy after retrofit work. Industry recovers waste heat, and flexible schedules ease peak demand.',
      'Making upgrades accessible to renters and households with limited savings.',
    ),
  },
  dilemma: {
    prompt: 'Which energy strategy should this gallery prioritise for 2046?',
    options: [
      {
        id: 'a',
        label: 'Renewable transition',
        description: 'Build more wind and solar alongside storage and transmission.',
        benefit: 'A wider mix of renewable power sources.',
        tradeoff: 'Needs space, connections and a plan for periods of low output.',
      },
      {
        id: 'b',
        label: 'Nuclear renaissance',
        description: 'Prioritise nuclear generation alongside renewables.',
        benefit: 'A steady source of low-carbon electricity.',
        tradeoff: 'Requires long projects, rigorous oversight and waste management.',
      },
      {
        id: 'c',
        label: 'Energy efficiency',
        description: 'Prioritise building upgrades, efficient equipment and flexible demand.',
        benefit: 'Less energy needed to deliver the same services.',
        tradeoff: 'Requires coordinated upgrades across many buildings and businesses.',
      },
    ],
  },
  curatorIntro: 'Every energy future starts with choices about how we generate, move and use power.',
};
