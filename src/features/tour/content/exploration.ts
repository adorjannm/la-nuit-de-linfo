import type { TopicContent } from '../contracts';

export const exploration: TopicContent = {
  id: 'exploration',
  name: 'Exploration',
  motto: 'Where we go next',
  intro:
    'From the smallest particle to the farthest light, this room is about looking further than before. Four moments between 2012 and 2022 each pushed the edge of what people can know and reach.',
  dilemma: 'One of these four never happened. Which one does history lose?',
  items: [
    {
      id: 'exploration-higgs-boson',
      topic: 'exploration',
      slot: 0,
      era: 'past',
      year: 2012,
      yearLabel: '2012',
      title: 'The Higgs boson is found',
      tagline: 'A particle predicted in 1964 appears in the debris of colliding protons.',
      story:
        'On 4 July 2012 the ATLAS and CMS experiments at CERN announced the discovery of a new particle with a mass of about 125 GeV, which matched the Higgs boson. Peter Higgs and others had predicted it nearly fifty years earlier, as part of the explanation of how particles acquire mass. Thousands of people built the Large Hadron Collider, a ring 27 km around, and the detectors that read its collisions. In 2013 François Englert and Peter Higgs received the Nobel Prize in Physics for the prediction.',
      facts: [
        { label: 'Announcement', value: '4 July 2012' },
        { label: 'Mass of the particle', value: 'about 125 GeV' },
        { label: 'Circumference of the LHC', value: '27 km' },
      ],
      sourceNote: 'CERN, announcement of 4 July 2012; The Nobel Prize in Physics 2013',
      ifErased:
        'Without it, the Standard Model stays unproven, and a generation of detectors and computing does not get built.',
      art: {
        alt: 'A ring of thin glowing tubes around a bright point, from which fine particle tracks fan out in all directions.',
      },
      ripple: { exploration: -16, technology: -8, health: -5 },
      rippleNotes: {
        exploration: 'Without the Higgs boson, the picture of how matter gets its mass stays a hope, and physics loses its anchor.',
        technology: 'Without the work around the Higgs boson, particle detectors and large-scale data computing mature more slowly.',
        health: 'Without the Higgs boson, detector and imaging techniques born in particle physics reach hospitals later.',
      },
    },
    {
      id: 'exploration-reusable-rockets',
      topic: 'exploration',
      slot: 1,
      era: 'past',
      year: 2015,
      yearLabel: '2015',
      title: 'A rocket lands, and flies again',
      tagline: 'A booster comes back from space and stands upright on a pad.',
      story:
        'On 21 December 2015 a SpaceX Falcon 9 launched eleven satellites from Cape Canaveral. Its first stage returned and landed upright on a pad nearby, the first time a booster of this class came back from orbital launch. In March 2017 a recovered Falcon 9 booster flew a second time. Reusing the most expensive part of a rocket changes the arithmetic of reaching space, and the number of launches has risen since. Satellites that watch the Earth, connect remote places and study the sky reach orbit more often.',
      facts: [
        { label: 'First landing of an orbital-class booster', value: '21 December 2015' },
        { label: 'Satellites on that flight', value: '11' },
        { label: 'First flight of a re-flown booster', value: 'March 2017' },
      ],
      sourceNote: 'SpaceX mission reports, Orbcomm-2 (2015) and SES-10 (2017)',
      ifErased:
        'Without it, going to orbit stays a single-use expense, and far fewer satellites and missions are affordable.',
      art: {
        alt: 'A slim rocket stage standing on four folded legs on a pad, a thin pillar of light trailing down from the sky above it.',
      },
      ripple: { exploration: -22, technology: -8, planet: -6, society: -5 },
      rippleNotes: {
        exploration: 'Without reusable rockets, every launch stays expensive, and fewer missions leave the ground.',
        technology: 'Without reusable rockets, satellite networks and the industries around them grow far more slowly.',
        planet: 'Without reusable rockets, fewer satellites watch the oceans, forests and weather and warn of disasters.',
        society: 'Without reusable rockets, communication links to remote and rural places arrive later.',
      },
    },
    {
      id: 'exploration-webb-telescope',
      topic: 'exploration',
      slot: 2,
      era: 'present',
      year: 2021,
      yearLabel: '2021',
      title: 'The James Webb Space Telescope',
      tagline: 'A gold mirror unfolds a million and a half kilometres away.',
      story:
        'On 25 December 2021 an Ariane 5 rocket lifted the James Webb Space Telescope from Kourou in French Guiana. The mission is a partnership of NASA, the European Space Agency and the Canadian Space Agency. Its 6.5 m mirror is made of eighteen hexagonal gold-coated segments that unfolded in space. Webb looks in infrared light and sits near a point called L2, far beyond the Moon. In July 2022 it released its first images, showing galaxies whose light left them billions of years ago.',
      facts: [
        { label: 'Launch', value: '25 December 2021' },
        { label: 'Primary mirror diameter', value: '6.5 m' },
        { label: 'Mirror segments', value: '18' },
      ],
      sourceNote: 'NASA, ESA and CSA, James Webb Space Telescope mission pages',
      ifErased:
        'Without it, the earliest galaxies and the air of distant worlds stay beyond our sight.',
      art: {
        alt: 'A honeycomb mirror of eighteen hexagonal gold panels held on a slender frame, tilted toward a speck of bright light.',
      },
      ripple: { exploration: -13, culture: -6, technology: -5 },
      rippleNotes: {
        exploration: 'Without the Webb telescope, the first galaxies and the atmospheres of other worlds remain unseen.',
        culture: 'Without the Webb telescope, the shared images of the deep sky that fill classrooms and screens never appear.',
        technology: 'Without the Webb telescope, ultra-precise optics and the engineering of deployable structures advance more slowly.',
      },
    },
    {
      id: 'exploration-dart',
      topic: 'exploration',
      slot: 3,
      era: 'present',
      year: 2022,
      yearLabel: '2022',
      title: 'DART moves an asteroid',
      tagline: 'A spacecraft crashes into a small moon and changes its orbit.',
      story:
        'On 26 September 2022 NASA’s DART spacecraft struck Dimorphos, a small moon that circles the asteroid Didymos. Neither body threatened Earth. The test asked whether a spacecraft can change a body’s path in space, and the answer was yes. Before the impact, Dimorphos took 11 hours and 55 minutes to circle Didymos. Afterwards it took 11 hours and 23 minutes, a shortening of about 32 minutes. For the first time, people deliberately changed the motion of a natural body in the solar system.',
      facts: [
        { label: 'Impact', value: '26 September 2022' },
        { label: 'Orbit before impact', value: '11 h 55 min' },
        { label: 'Orbit after impact', value: '11 h 23 min' },
      ],
      sourceNote: 'NASA, DART mission results and press release, 2022 and 2023',
      ifErased:
        'Without it, we would still not know whether a threatening asteroid could be turned aside.',
      art: {
        alt: 'A small rough rock circling a larger one on a thin ring of light, with a bright streak where a probe has just struck it.',
      },
      ripple: { exploration: -10, planet: -7, society: -5 },
      rippleNotes: {
        exploration: 'Without DART, planetary defence stays theory, and nobody has tested a deflection.',
        planet: 'Without DART, the planet faces any future asteroid without a proven way to nudge it away.',
        society: 'Without DART, the public has no concrete proof that humanity can defend itself from the sky.',
      },
    },
  ],
  future: {
    headline: 'In 2046 people look farther, reach orbit by timetable and keep watch on the sky.',
    summary:
      'The traveller found a crowded, busy sky where launches were routine and the first galaxies had names. A watch for dangerous asteroids ran quietly in the background. Not every mission went well, but each failure was studied openly.',
    baseline: 82,
    milestones: [
      {
        id: 'exploration-2046-orbit-timetable',
        title: 'Orbit on a timetable',
        witnessed:
          'Launches from reusable boosters leave on a published schedule, and carrying a small satellite into orbit costs about as much as a freight shipment.',
        dependsOn: [
          {
            itemId: 'exploration-reusable-rockets',
            effect: 'delayed',
            yours: 'Rockets are still thrown away after one flight, and launches are rare and costly.',
          },
          {
            itemId: 'planet-cheap-solar',
            effect: 'diminished',
            yours: 'Spacecraft and ground stations pay more for power, so fewer missions are worth the budget.',
          },
          {
            itemId: 'technology-smartphone',
            effect: 'delayed',
            yours: 'Compact sensors and processors are not cheap enough to fill small satellites.',
          },
        ],
      },
      {
        id: 'exploration-2046-first-galaxies',
        title: 'A map of the first galaxies',
        witnessed:
          'Students open an atlas of galaxies seen at the dawn of the universe, with their light analysed for water and carbon in distant planets.',
        dependsOn: [
          {
            itemId: 'exploration-webb-telescope',
            effect: 'lost',
            yours: 'The deep infrared sky stays blank, and the atlas begins thin and much later.',
          },
          {
            itemId: 'technology-deep-learning',
            effect: 'delayed',
            yours: 'Sorting millions of faint objects takes years of manual work, and the map fills in slowly.',
          },
          {
            itemId: 'culture-museums-online',
            effect: 'diminished',
            yours: 'Discoveries reach the public through a few journals and news reports, and fewer people see them.',
          },
        ],
      },
      {
        id: 'exploration-2046-planetary-watch',
        title: 'A watch on the sky for asteroids',
        witnessed:
          'A network of telescopes and probes tracks the nearby rocks, and a spacecraft is kept ready to nudge any that comes too close.',
        dependsOn: [
          {
            itemId: 'exploration-dart',
            effect: 'lost',
            yours: 'The watch tracks the rocks but has no tested way to move one, so a warning would come without a plan.',
          },
          {
            itemId: 'exploration-higgs-boson',
            effect: 'delayed',
            yours: 'The detectors and data tools that grew out of particle physics reach astronomers decades late.',
          },
          {
            itemId: 'society-billion-network',
            effect: 'diminished',
            yours: 'Citizen astronomers and open data spread slowly, so fewer people look up and report what they see.',
          },
        ],
      },
    ],
    verdicts: {
      better: 'Your 2046 looks farther and reaches higher than the one the traveller saw.',
      same: 'Your 2046 explores much as the traveller’s did, with the same telescopes, launches and watch on the sky.',
      worse: 'Your 2046 sees less of the sky and reaches orbit less often than the one the traveller saw.',
      collapsed: 'Your 2046 has stopped looking out: missions are rare, and the sky holds more unknowns than answers.',
    },
  },
};
