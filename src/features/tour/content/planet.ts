import type { TopicContent } from '../contracts';

export const planet: TopicContent = {
  id: 'planet',
  name: 'Planet',
  motto: 'Where we live',
  intro:
    'Four achievements from the last twenty years, each an attempt to keep one shared home livable. Walk toward today and read the plaques.',
  dilemma: 'One of these four never happened. Which one does history lose?',
  items: [
    {
      id: 'planet-seed-vault',
      topic: 'planet',
      slot: 0,
      era: 'past',
      year: 2008,
      yearLabel: '2008',
      title: 'The Svalbard Seed Vault opens',
      tagline: 'A backup of the world’s crops, kept frozen inside a mountain.',
      story:
        'On 26 February 2008, the Svalbard Global Seed Vault opened in a mountain on the Norwegian island of Spitsbergen. Run by the Norwegian government, the Crop Trust and NordGen, it stores duplicate samples of seeds from gene banks around the world. Countries keep ownership of what they deposit. If a collection is lost to war, disaster or neglect, it can be rebuilt from the copy. The vault is a quiet insurance policy for the varieties that feed people, and for the farmers who will need them.',
      facts: [
        { label: 'Opened', value: '26 February 2008' },
        { label: 'Capacity', value: '4.5 million seed varieties' },
        { label: 'Storage temperature', value: '−18 °C' },
      ],
      sourceNote: 'Crop Trust and NordGen, Svalbard Global Seed Vault fact sheets',
      ifErased:
        'Without it, a lost gene bank stays lost, and the crop varieties inside it are gone for good.',
      art: { alt: 'A vault door half-buried in ice, a single seed glowing inside.' },
      ripple: { planet: -11, health: -5, society: -3 },
      rippleNotes: {
        planet: 'Without the vault, crop varieties lost to disaster or war cannot be restored from a backup.',
        health: 'Without the vault, breeders have fewer varieties to draw on for nutritious, resilient food.',
        society: 'Without the vault, food supplies are more exposed to local shocks.',
      },
    },
    {
      id: 'planet-paris-agreement',
      topic: 'planet',
      slot: 1,
      era: 'past',
      year: 2015,
      yearLabel: '2015',
      title: 'The Paris Agreement',
      tagline: 'Nearly every country agrees on a shared limit for warming.',
      story:
        'On 12 December 2015, at the COP21 summit outside Paris, 196 parties adopted the Paris Agreement. For the first time, almost every country committed to hold warming well below 2 °C and to pursue 1.5 °C. Each one sets its own national targets and reports on them, and the targets are meant to tighten over time. The agreement entered into force on 4 November 2016. It gives every climate policy since then a common yardstick, and gives investors a clear signal.',
      facts: [
        { label: 'Temperature goal', value: 'Well below 2 °C, pursuing 1.5 °C' },
        { label: 'Adopted', value: '12 December 2015' },
        { label: 'Entered into force', value: '4 November 2016' },
      ],
      sourceNote: 'UNFCCC, Paris Agreement (2015) and COP21 decision 1/CP.21',
      ifErased:
        'Without it, every country negotiates alone, and there is no shared yardstick for the climate.',
      art: { alt: 'A ring of tall glass pillars around a small glowing globe, each pillar lit from within.' },
      ripple: { planet: -24, society: -8, exploration: -4, technology: -5 },
      rippleNotes: {
        planet: 'Without the agreement, national climate targets stay weak, scattered and unmeasured.',
        society: 'Without the agreement, cooperation between countries has no common ground to start from.',
        exploration: 'Without the agreement, there is less political will to fund Earth-observing missions.',
        technology: 'Without the agreement, clean-technology investment loses a clear signal to follow.',
      },
    },
    {
      id: 'planet-cheap-solar',
      topic: 'planet',
      slot: 2,
      era: 'present',
      year: 2020,
      yearLabel: '2020',
      title: 'Solar becomes the cheapest power',
      tagline: 'Sunlight beats coal and gas on price in the best places.',
      story:
        'In October 2020, the International Energy Agency reported that new solar power in the best locations offered some of the cheapest electricity ever seen. Over the preceding decade, panel prices fell steeply as factories scaled up and designs improved. Utilities, cities and households began choosing solar because it saved money, not only because it cut emissions. That shift moved clean energy from a policy goal to a market default, and it put affordable power within reach of places that never had a reliable grid.',
      facts: [
        { label: 'Reported by', value: 'IEA, October 2020' },
        { label: 'Fall in utility-scale solar cost, 2010–2023', value: 'About 90 %' },
      ],
      sourceNote: 'IEA, World Energy Outlook 2020; IRENA, Renewable Power Generation Costs',
      ifErased:
        'Without it, clean power stays a costly choice, and fossil plants keep winning on price.',
      art: { alt: 'A tilted solar panel of dark glass catching a beam of warm light, a small sun hovering above it.' },
      ripple: { planet: -20, technology: -8, society: -7 },
      rippleNotes: {
        planet: 'Without cheap solar, coal and gas stay the cheaper option for new power plants.',
        technology: 'Without cheap solar, electrified industry and transport lose their affordable clean supply.',
        society: 'Without cheap solar, millions of homes stay without reliable, affordable electricity.',
      },
    },
    {
      id: 'planet-30x30',
      topic: 'planet',
      slot: 3,
      era: 'present',
      year: 2022,
      yearLabel: '2022',
      title: 'Thirty by thirty for nature',
      tagline: 'Governments pledge to protect 30 % of land and sea by 2030.',
      story:
        'On 19 December 2022, at the COP15 biodiversity summit in Montreal, governments adopted the Kunming-Montreal Global Biodiversity Framework. Its 23 targets for 2030 include Target 3, a pledge to protect at least 30 % of the world’s land, inland waters, coasts and oceans. It also names the rights of Indigenous peoples and local communities as central to that effort. The pact does for nature what the Paris Agreement does for the climate: it turns a worry into a shared, measurable goal.',
      facts: [
        { label: 'Adopted', value: '19 December 2022' },
        { label: 'Targets for 2030', value: '23' },
        { label: 'Area to protect (Target 3)', value: 'At least 30 % of land and sea' },
      ],
      sourceNote: 'UN Convention on Biological Diversity, decision 15/4 (COP15, 2022)',
      ifErased:
        'Without it, protected areas stay a patchwork, and wild places keep shrinking with no goal to stop it.',
      art: { alt: 'A globe split in thirds, one third glowing green and wild, held in an open ring of light.' },
      ripple: { planet: -16, culture: -5, sports: -4 },
      rippleNotes: {
        planet: 'Without the pact, forests, reefs and wetlands lack a shared target for protection.',
        culture: 'Without the pact, landscapes and traditions tied to wild places lose their protection.',
        sports: 'Without the pact, outdoor sport loses wild places to run, climb and swim in.',
      },
    },
  ],
  future: {
    headline: 'A warmer world that learned to steady itself',
    summary:
      'The traveller saw a planet still bearing the marks of rising temperatures, with real losses along the way. But the worst was avoided: power came mostly from the sun and wind, wild places were being given back room, and countries kept the habit of measuring themselves against shared goals.',
    baseline: 74,
    milestones: [
      {
        id: 'planet-2046-solar-grid',
        title: 'Grids that run on sunlight',
        witnessed:
          'Cities draw most of their power from solar and wind, and rooftop panels are as ordinary as windows. Villages once beyond the grid now pay for their light with a phone.',
        dependsOn: [
          {
            itemId: 'planet-cheap-solar',
            effect: 'delayed',
            yours:
              'Solar stays a premium choice for years longer, and clean grids arrive decades after the traveller saw them.',
          },
          {
            itemId: 'planet-paris-agreement',
            effect: 'delayed',
            yours: 'With no shared goal pushing them, power companies move slowly, and coal plants run far longer.',
          },
          {
            itemId: 'society-mobile-money',
            effect: 'diminished',
            yours: 'Rural households cannot easily pay by the week, so off-grid solar reaches only a thin slice of them.',
          },
        ],
      },
      {
        id: 'planet-2046-living-harvests',
        title: 'Harvests that survive the heat',
        witnessed:
          'Fields grow hardy varieties bred from old seed collections, tuned for drought and heat. When a harvest fails somewhere, a backup variety is on its way.',
        dependsOn: [
          {
            itemId: 'planet-seed-vault',
            effect: 'diminished',
            yours:
              'Gene banks rely on scattered copies, and a few lost collections take their varieties with them.',
          },
          {
            itemId: 'health-crispr',
            effect: 'delayed',
            yours: 'Breeders work with slower, older methods, and heat-tolerant crops reach farmers years later.',
          },
        ],
      },
      {
        id: 'planet-2046-wild-third',
        title: 'A third of the world left wild',
        witnessed:
          'Reefs, forests and wetlands are protected across a third of the planet, watched by satellites. Wildlife corridors run beside motorways and through city edges.',
        dependsOn: [
          {
            itemId: 'planet-30x30',
            effect: 'lost',
            yours: 'No shared protection target ever exists, and wild places keep being cleared piece by piece.',
          },
          {
            itemId: 'technology-deep-learning',
            effect: 'diminished',
            yours: 'Satellite images are harder to read at scale, and illegal clearing is spotted late or not at all.',
          },
          {
            itemId: 'planet-paris-agreement',
            effect: 'diminished',
            yours: 'Without shared climate goals, forests and reefs face heat and fire with little coordinated help.',
          },
        ],
      },
    ],
    verdicts: {
      better: 'Your 2046 gives the planet more room to breathe than the one the traveller saw.',
      same: 'Your 2046 keeps the planet on much the same steady course as the one the traveller saw.',
      worse: 'Your 2046 has a hotter, poorer planet than the one the traveller saw.',
      collapsed: 'Your 2046 has a planet in deep trouble, with little left of the protections the traveller saw.',
    },
  },
};
