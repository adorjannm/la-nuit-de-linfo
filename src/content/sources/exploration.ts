import type { Source } from '@/domain/types';

/**
 * Sources for the Exploration gallery (D6, V2 exhibits E1–E4). Same rules as `planet.ts`: only
 * primary or reputable institutional sources, and every figure quoted in an exhibit appears in
 * the linked page. Each entry notes what the exhibits take from it; all were read on 2026-12-04.
 * Pages that show only a "last updated" date omit `published`.
 *
 * The Falcon 9, Crew-2 and Artemis II entries first appeared in the closed Beyond Earth content
 * (#68); they are repeated here under their own IDs so this gallery stands alone.
 */
export const explorationSources: Source[] = [
  // E1 Satellite Megaconstellations
  {
    // About 40,000 objects tracked by space surveillance networks, of which about 11,000 are
    // active payloads (data to the end of 2024); in heavily populated altitude bands the density
    // of active satellites is of the same order of magnitude as that of debris.
    id: 'esa-space-environment-report-2025',
    title: 'ESA Space Environment Report 2025',
    publisher: 'European Space Agency (ESA)',
    url: 'https://www.esa.int/Space_Safety/Space_Debris/ESA_Space_Environment_Report_2025',
    published: '2025-04-01',
    accessed: '2026-12-04',
  },
  {
    // 2.2 billion people remained offline in 2025; 85% of people in urban areas use the internet
    // against 58% in rural areas.
    id: 'itu-facts-and-figures-2025',
    title: 'Global number of Internet users increases, but disparities deepen key digital divides',
    publisher: 'International Telecommunication Union (ITU)',
    url: 'https://www.itu.int/en/mediacentre/Pages/PR-2025-11-17-Facts-and-Figures.aspx',
    published: '2025-11-17',
    accessed: '2026-12-04',
  },
  {
    // Satellite trails appeared in about 5% of Hubble ACS exposures in 2002 and about 10% by
    // 2022, as the number of satellites rises; no Hubble science programme has been affected so
    // far; the release frames this as sky contamination for telescopes on the ground and in orbit.
    id: 'stsci-hubble-satellite-trails-2023',
    title: 'Astronomers are Reducing Satellite Interference in Hubble Images',
    publisher: 'Space Telescope Science Institute (STScI)',
    url: 'https://www.stsci.edu/contents/news-releases/2023/news-2023-017',
    published: '2023-06-05',
    accessed: '2026-12-04',
  },

  // E2 Reusable Spaceflight
  {
    // December 2015: a Falcon 9 first stage returned to a landing pad near its Florida launch
    // site while the upper stage carried satellites to orbit. The page notes a Blue Origin booster
    // landing a month earlier, so the exhibit says "orbital rocket", not "first booster landing".
    id: 'nasa-apod-falcon-9-landing-2015',
    title: 'APOD: 2015 December 28 - Falcon 9 First Stage Landing',
    publisher: 'NASA Science (Astronomy Picture of the Day)',
    url: 'https://science.nasa.gov/image-article/apod-2015-december-28-falcon-9-first-stage-landing/',
    published: '2015-12-28',
    accessed: '2026-12-04',
  },
  {
    // April 2021 Crew-2: first crew mission to reuse both the Crew Dragon spacecraft and the
    // Falcon 9 rocket.
    id: 'nasa-crew-2-reuse-2021',
    title: 'NASA, SpaceX Officials Thrilled With Crew-2 Launch Success',
    publisher: 'NASA (Commercial Crew Program blog)',
    url: 'https://www.nasa.gov/blogs/commercialcrew/2021/04/23/nasa-spacex-officials-thrilled-with-crew-2-launch-success/',
    published: '2021-04-23',
    accessed: '2026-12-04',
  },
  {
    // Artemis II launched on SLS at 6:35 p.m. EDT on 1 April 2026 and splashed down in the
    // Pacific on 10 April 2026; crew Wiseman, Glover, Koch (NASA) and Hansen (CSA); 252,756 miles
    // from Earth at the farthest point; first astronauts to travel to the Moon in more than half
    // a century.
    id: 'nasa-artemis-ii-return',
    title: 'NASA Welcomes Record-Setting Artemis II Moonfarers Back to Earth',
    publisher: 'NASA',
    url: 'https://www.nasa.gov/news-release/nasa-welcomes-record-setting-artemis-ii-moonfarers-back-to-earth/',
    published: '2026-04-10',
    accessed: '2026-12-04',
  },
  {
    // NOAA modelling (Maloney et al., 2022): kerosene-fuelled rocket engines emit black carbon
    // (soot) directly into the stratosphere; a modelled tenfold increase in such launches warms
    // the stratosphere and reduces ozone.
    id: 'noaa-csl-rocket-black-carbon-2022',
    title: 'Projected increase in space travel may damage ozone layer',
    publisher: 'NOAA Chemical Sciences Laboratory',
    url: 'https://csl.noaa.gov/news/2022/352_0621.html',
    published: '2022-06-21',
    accessed: '2026-12-04',
  },

  // E3 Earth Observation Satellites
  {
    // Sentinel-1A, the first Copernicus satellite, lifted off on a Soyuz from Europe's Spaceport
    // in Kourou on 3 April 2014; its radar gives all-weather, day-and-night imagery.
    id: 'esa-sentinel-1a-launch-2014',
    title: 'Europe lofts first Copernicus environmental satellite',
    publisher: 'European Space Agency (ESA)',
    url: 'https://www.esa.int/Newsroom/Press_Releases/Europe_lofts_first_Copernicus_environmental_satellite',
    published: '2014-04-03',
    accessed: '2026-12-04',
  },
  {
    // The radar can "see" through clouds, rain and darkness, which makes it particularly useful
    // for monitoring floods.
    id: 'esa-sentinel-1-emergency-response',
    title: 'Emergency response',
    publisher: 'European Space Agency (ESA)',
    url: 'https://esa.int/Applications/Observing_the_Earth/Copernicus/Sentinel-1/Emergency_response',
    published: '2014-02-28',
    accessed: '2026-12-04',
  },
  {
    // A decade of Sentinel-1 radar data has tracked how fast glaciers and the Greenland and
    // Antarctic ice sheets flow.
    id: 'esa-sentinel-1-ice-sheets-2026',
    title: 'Sentinel-1’s decade of essential data over shifting ice sheets',
    publisher: 'European Space Agency (ESA)',
    url: 'https://www.esa.int/Applications/Observing_the_Earth/Copernicus/Sentinel-1/Sentinel-1_provides_essential_data_over_shifting_ice_sheets',
    published: '2026-01-07',
    accessed: '2026-12-04',
  },
  {
    // Sentinel-1C launched on Vega-C on 5 December 2024.
    id: 'esa-sentinel-1c-launch-2024',
    title: 'Double win for Europe: Sentinel-1C and Vega-C take to the skies',
    publisher: 'European Space Agency (ESA)',
    url: 'https://esa.int/Applications/Observing_the_Earth/Copernicus/Sentinel-1/Double_win_for_Europe_Sentinel-1C_and_Vega-C_take_to_the_skies',
    published: '2024-12-05',
    accessed: '2026-12-04',
  },
  {
    // Sentinel-1D launched on Ariane 6 on 4 November 2025, the last of the first generation.
    id: 'esa-sentinel-1d-launch-2025',
    title: 'Copernicus Sentinel-1D reaches orbit on Ariane 6',
    publisher: 'European Space Agency (ESA)',
    url: 'https://www.esa.int/Newsroom/Press_Releases/Copernicus_Sentinel-1D_reaches_orbit_on_Ariane_6',
    published: '2025-11-04',
    accessed: '2026-12-04',
  },
  {
    // NASA's Science Mission Directorate groups five divisions: astrophysics, biological and
    // physical sciences, Earth science, heliophysics and planetary science. The exhibit uses this
    // only to show that Earth observation and space exploration draw on shared science budgets.
    id: 'nasa-science-mission-directorate-about',
    title: 'About NASA Science Data',
    publisher: 'NASA Science Mission Directorate',
    url: 'https://science.data.nasa.gov/about',
    accessed: '2026-12-04',
  },

  // E4 Deep-Ocean Exploration
  {
    // James Cameron reached the Challenger Deep alone in DEEPSEA CHALLENGER at 7:52 a.m. local
    // time on Monday 26 March 2012, at 35,756 feet (10,898 metres); the only earlier visitors
    // reached it in 1960, in a bathyscaphe.
    id: 'natgeo-cameron-challenger-deep-2012',
    title: 'James Cameron Now at Ocean’s Deepest Point',
    publisher: 'National Geographic',
    url: 'https://www.nationalgeographic.com/adventure/article/120325-james-cameron-mariana-trench-challenger-deep-deepest-science-sub',
    published: '2012-03-27',
    accessed: '2026-12-04',
  },
  {
    // Woods Hole Oceanographic Institution's page on the vehicle, transferred to WHOI in 2013,
    // with its vertical orientation in the water.
    id: 'whoi-deepsea-challenger',
    title: 'HOV DEEPSEA CHALLENGER',
    publisher: 'Woods Hole Oceanographic Institution (WHOI)',
    url: 'https://www.whoi.edu/what-we-do/explore/underwater-vehicles/deepseachallenger/',
    accessed: '2026-12-04',
  },
  {
    // On World Hydrography Day (21 June 2025), Seabed 2030 announced that 27.3% of the world's
    // ocean floor had been mapped to modern standards.
    id: 'nippon-foundation-seabed-2030-2025',
    title: '27.3% of World’s Ocean Floor Now Mapped in Seabed 2030 Project',
    publisher: 'The Nippon Foundation',
    url: 'https://tnfsa.nippon-foundation.or.jp/news/2756701',
    published: '2025-08-04',
    accessed: '2026-12-04',
  },
  {
    // The Agreement on Biodiversity Beyond National Jurisdiction (BBNJ, the High Seas Treaty)
    // entered into force on 17 January 2026, 120 days after its 60th ratification.
    id: 'ec-high-seas-treaty-in-force-2026',
    title: 'High Seas Treaty enters into force: A milestone for ocean conservation',
    publisher: 'European Commission (DG MARE)',
    url: 'https://oceans-and-fisheries.ec.europa.eu/news/high-seas-treaty-enters-force-milestone-ocean-conservation-2026-01-16_en',
    published: '2026-01-16',
    accessed: '2026-12-04',
  },
  {
    // In July 2025 the ISA Council was still elaborating the regulations for exploiting deep-sea
    // minerals and asked for a further revised text; they had not been adopted.
    id: 'isa-council-30th-session-part-2',
    title: 'ISA Council concludes second part of its 30th session',
    publisher: 'International Seabed Authority (ISA)',
    url: 'https://www.isa.org.jm/news/isa-council-concludes-second-part-of-its-30th-session/',
    published: '2025-08-21',
    accessed: '2026-12-04',
  },
];
