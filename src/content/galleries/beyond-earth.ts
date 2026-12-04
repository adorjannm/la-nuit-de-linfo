import type { Gallery } from '@/domain/types';
import { FUTURE_LABEL } from './planet';

/**
 * The Beyond Earth gallery (D6): reusable rockets, lunar exploration and the choices ahead
 * in space. Past and present exhibits state only facts found in the cited sources (see
 * `src/content/sources/beyond-earth.ts`). Future exhibits are clearly labelled speculative
 * scenarios built on those foundations, not predictions.
 *
 * Exhibit ID convention: `<gallery>-past`, `<gallery>-present`, `<gallery>-future-<a|b|c>`.
 * Assets: none registered yet; `assetIds` are filled once licensed images are verified.
 */
export const beyondEarthGallery: Gallery = {
  id: 'beyond-earth',
  title: 'Beyond Earth',
  description:
    'From rocket boosters that land and fly again to astronauts circling the Moon — and the choices that will decide where we explore next.',
  curatorIntro:
    'Welcome to Beyond Earth. Let your eyes adjust to the dark: in 2026, four astronauts flew around the Moon and came safely home, the first crew to make that journey in more than half a century.',
  theme: {
    accent: '#2a2f4a',
    wall: '#e9eaf0',
    floor: '#6f7184',
    text: '#151827',
    lighting: 'dramatic',
  },

  past: {
    id: 'beyond-earth-past',
    galleryId: 'beyond-earth',
    period: 'past',
    yearLabel: '2015–2021',
    title: 'Rockets That Fly Again',
    summary:
      'In December 2015, while the upper stage of a SpaceX Falcon 9 rocket carried several communications satellites into low Earth orbit, its first stage flew back and set down on a landing pad not far from its Florida launch site. NASA’s Astronomy Picture of the Day called the landing the first of its kind, following a booster landing by Blue Origin a month earlier. Landing meant the booster itself could fly again, and in April 2021, for the first time, astronauts launched on a Falcon 9 rocket and in a Crew Dragon capsule that had both flown before.',
    detail:
      'According to NASA, Crew-2 was the first crew mission to reuse both the Crew Dragon spacecraft and the Falcon 9 rocket: the rocket’s first stage had launched the Crew-1 astronauts, and the capsule, Endeavour, had flown the Demo-2 test flight. The sources cited here record what flew and when. They do not measure how much reuse has changed the price of reaching orbit, so no savings figure is given.',
    whyItMatters:
      'A rocket that lands and flies again is treated less like a firework and more like an aircraft. That shift could shape how often satellites, scientists and astronauts reach space in the decades ahead.',
    connections:
      'From rockets that return to Earth to astronauts returning to the Moon — see the present-day exhibit, The Return to the Moon.',
    sourceIds: ['nasa-apod-falcon-9-first-stage-landing-2015', 'nasa-crew-2-launch-reuse-2021'],
    assetIds: [],
  },

  present: {
    id: 'beyond-earth-present',
    galleryId: 'beyond-earth',
    period: 'present',
    yearLabel: '2026',
    title: 'The Return to the Moon',
    summary:
      'The Moon is busy again. In April 2026, NASA’s Artemis II mission carried four astronauts around the Moon and back — according to NASA, the first crew to make that journey in more than half a century. Robots led the way. India’s Chandrayaan-3 landed near the lunar south pole in August 2023, according to ISRO. In 2024, China’s Chang’e-6 returned 1,935.3 grams of the first samples ever collected on the Moon’s far side, and Intuitive Machines’ Odysseus made the first commercial uncrewed landing on the Moon.',
    detail:
      'Artemis II followed Artemis I, an uncrewed test flight launched in November 2022. The Artemis II crew — NASA astronauts Reid Wiseman, Victor Glover and Christina Koch and Canadian Space Agency astronaut Jeremy Hansen — reached 252,756 miles (about 406,800 km) from Earth at their farthest point, farther than any humans before them. Odysseus and Firefly Aerospace’s Blue Ghost, which landed in March 2025 carrying 10 NASA instruments, both flew under NASA’s Commercial Lunar Payload Services initiative. According to a Xinhua report published by CNSA, scientists studying the Chang’e-6 samples found evidence of volcanic activity on the far side about 4.2 and 2.8 billion years ago. NASA plans the first crewed Artemis landing for 2028; plans and dates are as published at the time of writing.',
    whyItMatters:
      'For the first time in more than half a century, people on Earth have watched astronauts travel to the Moon. The research being done there now will shape what humanity chooses to build there next.',
    connections:
      'Follows the rockets that fly again in the past exhibit. Three possible futures branch from here: watching over Earth from orbit, research facilities on the Moon, or exploration deeper into the Solar System.',
    sourceIds: [
      'nasa-artemis-ii-return-2026',
      'nasa-artemis-i-mission',
      'isro-chandrayaan-3-landing',
      'cnsa-chang-e-6-far-side-samples',
      'nasa-odysseus-first-commercial-landing',
      'nasa-blue-ghost-mission-1-landing',
      'cnsa-chang-e-6-far-side-volcanism',
      'nasa-artemis-moon-to-mars',
    ],
    assetIds: [],
  },

  future: {
    a: {
      strategyId: 'a',
      exhibit: {
        id: 'beyond-earth-future-a',
        galleryId: 'beyond-earth',
        period: 'future',
        yearLabel: '2046',
        title: 'The Watchful Orbit',
        summary: `${FUTURE_LABEL}. Fleets of satellites take the planet’s pulse every day, measuring sea level, ice, forests, soil moisture and greenhouse gases. Their long, carefully calibrated records are open to everyone, and farmers, city planners and climate scientists read them like a health chart for the Earth.`,
        detail:
          'The Global Climate Observing System (GCOS) currently defines 55 essential climate variables needed to monitor Earth’s climate, and two-thirds of them (38) are measured only or mainly from space, according to ESA. ESA’s Climate Change Initiative already addresses 27 of those 38. This exhibit imagines every space-measurable variable being tracked in long, unbroken and openly shared records. The objects on display are illustrations, not forecasts.',
        whyItMatters:
          'Reliable measurements from orbit could help communities prepare for floods, droughts and heatwaves, and let anyone check how the climate is changing.',
        connections:
          'Turns the rockets of the past exhibit back towards home: instead of leaving Earth behind, this pathway keeps watch over it. Competes with lunar and deep-space ambitions for the same investment.',
        sourceIds: ['esa-cci-climate-challenge-ecvs'],
        assetIds: [],
      },
      foundations:
        'GCOS currently defines 55 essential climate variables, two-thirds of which (38) are measured only or mainly from space; ESA’s Climate Change Initiative addresses 27 of those 38 (ESA).',
      enablingConditions:
        'Steady funding to replace ageing satellites without gaps, open data policies, careful calibration so records from different missions can be compared, and measurements on the ground to check what satellites see.',
      remainingChallenge:
        'Climate records are most valuable when they are long and unbroken: satellites wear out, and a single gap or calibration error can weaken decades of measurements.',
      byInvestment: {
        none: 'This pathway was not prioritised. Existing satellites keep observing the planet, but some ageing missions are not replaced and gaps appear in long climate records.',
        limited: 'Core climate satellites are maintained, but new measurements, such as finer maps of greenhouse gases and soil moisture, stay at the demonstration stage.',
        moderate: 'Coordinated satellite fleets track most essential climate variables, and their data feed national climate services and early-warning systems.',
        high: 'Every essential climate variable that can be measured from space is tracked continuously, in open records that anyone can explore.',
      },
      letterFragment:
        'You chose to turn our eyes back towards Earth. In our time, satellites take the planet’s pulse every day, and anyone can see how the climate is changing.',
    },
    b: {
      strategyId: 'b',
      exhibit: {
        id: 'beyond-earth-future-b',
        galleryId: 'beyond-earth',
        period: 'future',
        yearLabel: '2046',
        title: 'The Lunar Research Station',
        summary: `${FUTURE_LABEL}. Near the Moon’s south pole, a small research station hosts rotating international crews. Scientists study the ice hidden in permanently shadowed craters, run long experiments in low gravity and learn how people can live for months on another world.`,
        detail:
          'NASA plans a Moon Base near the lunar south pole where astronauts would live and work, as part of building a lasting human presence on the surface. A 2018 analysis of data from the Moon Mineralogy Mapper, an instrument aboard India’s Chandrayaan-1, confirmed water ice in several permanently shadowed regions of the Moon, according to NASA. This exhibit imagines that base growing into a permanent, international research station. The objects on display are illustrations, not forecasts.',
        whyItMatters:
          'Long stays would let scientists study the Moon for months rather than days, and the know-how for living with scarce water, air and power could also help people in remote places on Earth.',
        connections:
          'Grows directly from the Artemis plans of the present exhibit; a lasting base could also become a proving ground for journeys deeper into space.',
        sourceIds: ['nasa-artemis-moon-to-mars', 'nasa-moon-water-and-ices'],
        assetIds: [],
      },
      foundations:
        'NASA’s plans for a Moon Base near the lunar south pole as part of a lasting human presence, and the 2018 confirmation of water ice in permanently shadowed regions of the Moon (NASA).',
      enablingConditions:
        'Reliable transport and landers, power systems that keep working through the lunar night, international agreements on sharing lunar resources, and funding sustained over decades.',
      remainingChallenge:
        'The Moon is a harsh place to live: abrasive dust, radiation, extreme temperatures and the distance from help make every long stay risky and expensive.',
      byInvestment: {
        none: 'This pathway was not prioritised. Astronauts still visit the Moon from time to time, but no one stays for long.',
        limited: 'Robotic outposts and short crewed missions study the south pole, but there is no permanent station.',
        moderate: 'A small base near the south pole hosts crews for weeks at a time and tests ways to turn lunar ice into usable water.',
        high: 'A permanent international research station near the south pole hosts rotating crews, laboratories and a growing community of scientists.',
      },
      letterFragment:
        'You chose to build a home for science on the Moon. In our time, researchers live and work near the lunar south pole, and the Earth hangs low on their horizon.',
    },
    c: {
      strategyId: 'c',
      exhibit: {
        id: 'beyond-earth-future-c',
        galleryId: 'beyond-earth',
        period: 'future',
        yearLabel: '2046',
        title: 'Journeys to Distant Worlds',
        summary: `${FUTURE_LABEL}. Robotic explorers travel to asteroids, moons and planets across the Solar System and bring pieces of them home. In laboratories around the world, scientists study these fragments to learn how planets formed, while the first crews prepare for journeys far beyond the Moon.`,
        detail:
          'In September 2023, NASA’s OSIRIS-REx mission delivered 121.6 grams of material from the asteroid Bennu, the biggest sample of an asteroid ever gathered in space and more than double the amount the mission needed. NASA is preserving at least 70% of it for future research by scientists worldwide, and the agency names Mars as the horizon goal for human exploration. This exhibit imagines many more such journeys. The objects on display are illustrations, not forecasts.',
        whyItMatters:
          'Samples brought home can be studied for decades with instruments that have not yet been invented, so a single journey can keep teaching new generations.',
        connections:
          'Builds on the sample-return skills shown by Chang’e-6 in the present exhibit; a lasting presence on the Moon could become a stepping stone for the longest journeys.',
        sourceIds: ['nasa-osiris-rex-bulk-sample-mass', 'nasa-artemis-moon-to-mars'],
        assetIds: [],
      },
      foundations:
        'NASA’s OSIRIS-REx delivered 121.6 grams of asteroid Bennu to Earth in 2023, the biggest asteroid sample ever gathered in space, and NASA names Mars as the horizon goal for human exploration.',
      enablingConditions:
        'Long-term science budgets, reliable deep-space propulsion and communications, international sharing of samples and data, and care not to contaminate the worlds being studied.',
      remainingChallenge:
        'Deep-space missions take years or decades to deliver results, and sending people beyond the Moon still means solving long exposure to radiation and isolation.',
      byInvestment: {
        none: 'This pathway was not prioritised. A few robotic probes still explore the Solar System, but new sample-return missions are rare and slow to arrive.',
        limited: 'Occasional robotic missions return small samples from asteroids and moons, shared among a handful of laboratories.',
        moderate: 'A steady programme of robotic missions brings samples home from several worlds, and crewed journeys beyond the Moon are planned in detail.',
        high: 'Robotic explorers visit worlds across the Solar System, sample-return missions arrive regularly, and the first crew is preparing to set out for Mars.',
      },
      letterFragment:
        'You chose to reach for distant worlds. In our time, fragments of asteroids and moons rest in laboratories around the world, and each one tells us more about how our own planet was made.',
    },
  },

  dilemma: {
    prompt: 'Where should space investment focus?',
    options: [
      {
        id: 'a',
        label: 'Earth observation',
        description: 'Use satellites to watch over the climate, oceans, land and ice of our own planet.',
        benefit: 'Produces shared data that helps every country understand and respond to a changing climate.',
        tradeoff: 'Keeps exploration close to home, and satellite fleets must be renewed constantly to avoid gaps in the records.',
      },
      {
        id: 'b',
        label: 'Lunar research facilities',
        description: 'Build a lasting research presence near the Moon’s south pole.',
        benefit: 'Lets scientists study the Moon for long periods and learn how people can live and work beyond Earth.',
        tradeoff: 'Expensive and risky, and its benefits for daily life on Earth are mostly indirect.',
      },
      {
        id: 'c',
        label: 'Deep-space exploration',
        description: 'Send robotic missions, and later crews, to asteroids, planets and their moons.',
        benefit: 'Tackles fundamental questions about how planets formed and whether life exists elsewhere.',
        tradeoff: 'Missions take many years to deliver results, and most of their benefits on Earth come indirectly, through new knowledge and technology.',
      },
    ],
  },
};
