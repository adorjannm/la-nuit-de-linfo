/**
 * Gallery 06, Exploration: "The Final Frontier" (D6). Four decision-relevant exhibits, from the
 * deepest ocean trench to the far side of the Moon, written in the shared V2 `MuseumExhibit`
 * shape. Text states only facts found in the cited sources (`src/content/sources/exploration.ts`)
 * and describes effects up to 2026. It never states weights, outcomes or recommendations: the
 * visitor decides in the Decision Chamber. The fictional impact model lives centrally (D1).
 */

// TODO(integration): import these types from '@/domain/exhibits' once D1's
// `d1-v2-exhibit-foundation` merges, then delete the local copies below.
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
  /** Exactly three past (2006–2025) and one present (2026) exhibit per gallery. */
  era: 'past' | 'present';
  title: string;
  period: string;
  /** One or two plain sentences: the exhibit's plaque. */
  summary: string;
  past: string;
  present: string;
  positiveEffects: ExhibitEffect[];
  negativeEffects: ExhibitEffect[];
  compromise: string;
  sourceIds: string[];
  assetIds: string[];
  status: 'outline' | 'published';
}

export const explorationExhibits: readonly MuseumExhibit[] = [
  {
    id: 'E1',
    galleryId: 'exploration',
    era: 'present',
    title: 'Satellite Megaconstellations',
    period: '2026',
    summary:
      'Thousands of satellites now circle low above the Earth in vast constellations, bringing internet access to places that cables and towers do not reach.',
    past:
      'In the late 2010s, companies began building large constellations of internet satellites in low Earth orbit. Near-Earth space filled quickly: by the end of 2024, space surveillance networks were tracking about 40,000 objects in orbit, of which about 11,000 were working satellites, according to the European Space Agency.',
    present:
      'In 2026, satellite internet can reach remote areas where laying cables or building towers is difficult. The need is real: according to the International Telecommunication Union, 2.2 billion people were still offline in 2025, and only 58% of people in rural areas used the internet, against 85% in cities. Orbit is getting crowded too. In its busiest altitudes, working satellites are now about as dense as space debris (ESA), and satellite trails cross a growing share of telescope images: about 10% of the exposures taken by one of Hubble’s cameras in 2022, up from 5% in 2002, although no Hubble science programme has yet been affected (Space Telescope Science Institute).',
    positiveEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Brings internet access to remote and underserved regions, with new ways to communicate and greater connectivity across great distances.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'exploration',
        kind: 'direct',
        text: 'Crowds low Earth orbit, adding potential collision risks, and leaves bright satellite trails that interfere with astronomical observations.',
      },
    ],
    compromise:
      'Connecting the people who are still offline matters to millions of lives, but every additional satellite shares the same orbits and the same night sky with science and other missions. The open question is how much more of near-Earth space to fill, and how fast.',
    sourceIds: ['esa-space-environment-report-2025', 'itu-facts-and-figures-2025', 'stsci-hubble-satellite-trails-2023'],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'E2',
    galleryId: 'exploration',
    era: 'past',
    title: 'Reusable Spaceflight',
    period: '2015–2025',
    summary:
      'In 2015 the first stage of an orbital rocket flew back and landed upright. Reusable launchers are part of a new era of spaceflight that has taken astronauts back around the Moon.',
    past:
      'In December 2015, while its upper stage carried satellites into orbit, the first stage of a SpaceX Falcon 9 rocket flew back and set down on a landing pad near its Florida launch site. NASA’s Astronomy Picture of the Day called the landing the first of its kind, following a booster landing by Blue Origin a month earlier. Landing meant the booster could fly again: in April 2021, NASA’s Crew-2 astronauts became the first crew to launch on a Falcon 9 rocket and in a Crew Dragon capsule that had both flown before.',
    present:
      'Missions now rely on a growing launch infrastructure in which reusable boosters fly alongside expendable rockets. On 1 April 2026, NASA’s Artemis II mission launched four astronauts (Reid Wiseman, Victor Glover, Christina Koch and Canadian Space Agency astronaut Jeremy Hansen) on a journey around the Moon. At their farthest they were 252,756 miles (about 406,800 km) from Earth, and on 10 April 2026 they splashed down in the Pacific Ocean, the first people to travel to the Moon in more than half a century.',
    positiveEffects: [
      {
        galleryId: 'exploration',
        kind: 'direct',
        text: 'Opens more opportunities for scientific and crewed missions and widens access to space; reusing boosters can reduce the cost of some launches.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'planet',
        kind: 'direct',
        text: 'Every launch releases exhaust high in the atmosphere. NOAA modelling found that soot from kerosene-fuelled rocket engines would warm the stratosphere and thin the ozone layer if such launches grew tenfold, so the environmental pressure rises with launch frequency.',
      },
    ],
    compromise:
      'Reusable rockets open space to more science and more people, but each launch leaves an atmospheric footprint, and that footprint grows with the number of launches. How much more launch activity is worth it is a judgement each society has to make.',
    sourceIds: ['nasa-apod-falcon-9-landing-2015', 'nasa-crew-2-reuse-2021', 'nasa-artemis-ii-return', 'noaa-csl-rocket-black-carbon-2022'],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'E3',
    galleryId: 'exploration',
    era: 'past',
    title: 'Earth Observation Satellites',
    period: '2014–2025',
    summary:
      'Radar satellites such as Sentinel-1 watch the whole planet by day and night, even through cloud, keeping track of floods, ice and changing land.',
    past:
      'On 3 April 2014, a Soyuz rocket lifted off from Europe’s Spaceport in Kourou, French Guiana, carrying Sentinel-1A, the first satellite of Europe’s Copernicus environmental programme. Its radar provides all-weather, day-and-night images of the Earth’s surface. The mission grew into a family: Sentinel-1C launched in December 2024 and Sentinel-1D in November 2025, completing the first generation.',
    present:
      'Because radar can see through clouds, rain and darkness, Sentinel-1 is particularly useful for monitoring floods, according to ESA, and a decade of its data has tracked how fast glaciers and the Greenland and Antarctic ice sheets flow. Observations like these feed climate research and disaster preparedness. They also depend on specialised satellites, launches, ground stations and long-term science funding. At NASA, for example, Earth science is one of five divisions of the same Science Mission Directorate as planetary science and astrophysics, so their priorities have to be balanced.',
    positiveEffects: [
      {
        galleryId: 'planet',
        kind: 'direct',
        text: 'Improves understanding of environmental change and supports disaster monitoring and preparedness, with regular observations of the Earth’s land, ice, oceans and atmosphere.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'exploration',
        kind: 'resource',
        text: 'A resource-allocation trade-off rather than a harmful effect: observation satellites need specialised infrastructure and science funding that other exploration missions also compete for.',
      },
    ],
    compromise:
      'Watching our own planet and exploring beyond it often draw on the same budgets, launch slots and expertise. Neither is harmful in itself: the compromise is about which questions get the resources first.',
    sourceIds: [
      'esa-sentinel-1a-launch-2014',
      'esa-sentinel-1c-launch-2024',
      'esa-sentinel-1d-launch-2025',
      'esa-sentinel-1-emergency-response',
      'esa-sentinel-1-ice-sheets-2026',
      'nasa-science-mission-directorate-about',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'E4',
    galleryId: 'exploration',
    era: 'past',
    title: 'Deep-Ocean Exploration',
    period: '2012–2025',
    summary:
      'In 2012 a lone pilot dived almost 11 kilometres to the deepest point of the ocean. Most of the sea floor is still unmapped.',
    past:
      'On 26 March 2012, explorer and film-maker James Cameron piloted the DEEPSEA CHALLENGER alone to the Challenger Deep in the Mariana Trench and recorded a depth of 10,898 metres (35,756 feet), according to National Geographic. Only one earlier crew, in 1960, had reached the Challenger Deep, and Cameron was the first to do it solo. His upright, torpedo-like submersible was transferred to the Woods Hole Oceanographic Institution in 2013.',
    present:
      'In 2026, deep-ocean science combines crewed submersibles, robots and ship-borne sonar. As of June 2025, only 27.3% of the world’s ocean floor had been mapped to modern standards, according to the Seabed 2030 project. Protection is catching up with exploration: the High Seas Treaty, which covers marine biodiversity beyond national jurisdiction, entered into force on 17 January 2026. Scientific research, with careful sampling and shared data, is a different activity from commercial deep-sea mining, whose rules were still being negotiated at the International Seabed Authority in 2025.',
    positiveEffects: [
      {
        galleryId: 'exploration',
        kind: 'direct',
        text: 'Deepens understanding of marine ecosystems and leads to the discovery of previously unknown environments and organisms, adding to scientific knowledge of the Earth’s oceans.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'planet',
        kind: 'conditional',
        text: 'Poorly managed expeditions and intensive sampling can disturb fragile deep-sea environments. The risk comes from how exploration is done, and is distinct from the damage caused by extraction.',
      },
    ],
    compromise:
      'Knowing the deep ocean is the first step to protecting it, yet every visit touches places few people will ever see. Careful research and damaging extraction are very different things; the compromise lies in how much exploring to do, and how carefully.',
    sourceIds: [
      'natgeo-cameron-challenger-deep-2012',
      'whoi-deepsea-challenger',
      'nippon-foundation-seabed-2030-2025',
      'ec-high-seas-treaty-in-force-2026',
      'isa-council-30th-session-part-2',
    ],
    assetIds: [],
    status: 'published',
  },
];

/** Closing words of the last gallery, for AURA or the room, leading on to the Decision Chamber. */
export const EXPLORATION_REFLECTION =
  'Humanity has always explored the unknown. Every frontier offers knowledge and opportunity, but reaching it requires resources, responsibility and difficult choices.';
