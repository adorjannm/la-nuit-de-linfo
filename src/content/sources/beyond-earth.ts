import type { Source } from '@/domain/types';

/**
 * Sources for the Beyond Earth gallery (D6). Same rules as `planet.ts`: only primary or
 * reputable institutional sources, and every figure quoted in an exhibit must appear in
 * the linked document. Pages that show only a "last updated" date omit `published`.
 */
export const beyondEarthSources: Source[] = [
  {
    // December 2015: Falcon 9 first stage set down on a landing pad near its Florida launch
    // site while the second stage carried communications satellites into low Earth orbit;
    // the page calls the controlled landing the first of its kind, following a booster landing
    // by Blue Origin the month before, so exhibits must not present booster landings as new.
    id: 'nasa-apod-falcon-9-first-stage-landing-2015',
    title: 'APOD: 2015 December 28 - Falcon 9 First Stage Landing',
    publisher: 'NASA Science (Astronomy Picture of the Day)',
    url: 'https://science.nasa.gov/image-article/apod-2015-december-28-falcon-9-first-stage-landing/',
    published: '2015-12-28',
    accessed: '2026-12-04',
  },
  {
    // April 2021 Crew-2: first reuse of the Crew Dragon spacecraft and Falcon 9 rocket on a
    // crew mission; the Falcon 9 had flown the Crew-1 astronauts, capsule Endeavour flew Demo-2.
    id: 'nasa-crew-2-launch-reuse-2021',
    title: 'NASA, SpaceX Officials Thrilled With Crew-2 Launch Success',
    publisher: 'NASA (Commercial Crew Program blog)',
    url: 'https://www.nasa.gov/blogs/commercialcrew/2021/04/23/nasa-spacex-officials-thrilled-with-crew-2-launch-success/',
    published: '2021-04-23',
    accessed: '2026-12-04',
  },
  {
    // Chandrayaan-3 lander landed near the lunar south pole on 23 August 2023.
    id: 'isro-chandrayaan-3-landing',
    title: 'Instrument on Chandrayaan-3 lander started serving as a location marker near lunar south pole',
    publisher: 'Indian Space Research Organisation (ISRO)',
    url: 'https://www.isro.gov.in/Chandrayaan-3_lander_Instrument.html',
    published: '2024-01-19',
    accessed: '2026-12-04',
  },
  {
    // Chang'e-6 collected 1,935.3 grams from the far side of the Moon, the first far-side
    // samples in human history; return capsule landed in Inner Mongolia on 25 June 2024.
    id: 'cnsa-chang-e-6-far-side-samples',
    title: "China's Chang'e-6 collects 1,935.3 grams of samples from moon's far side",
    publisher: 'China National Space Administration (CNSA), from Xinhua',
    url: 'https://www.cnsa.gov.cn/english/n6465652/n6465653/c10573163/content.html',
    published: '2024-06-29',
    accessed: '2026-12-04',
  },
  {
    // Xinhua report republished by CNSA: research on Chang'e-6 samples found evidence of
    // far-side volcanic activity about 4.2 and 2.8 billion years ago. The page does not say
    // which journal reported these ages, so exhibits do not name one.
    id: 'cnsa-chang-e-6-far-side-volcanism',
    title: "China's Chang'e-6 sheds first light on evolution history of moon's far side",
    publisher: 'China National Space Administration (CNSA), from Xinhua',
    url: 'https://www.cnsa.gov.cn/english/n6465652/n6465653/c10687632/content.html',
    published: '2025-07-10',
    accessed: '2026-12-04',
  },
  {
    // Intuitive Machines' Nova-C lander Odysseus landed near Malapert A in the Moon's South Pole
    // region on 22 February 2024: first commercial uncrewed Moon landing, first successful CLPS delivery.
    id: 'nasa-odysseus-first-commercial-landing',
    title: 'NASA Tech Contributes to Soft Moon Landing, Agency Science Underway',
    publisher: 'NASA',
    url: 'https://www.nasa.gov/news-release/nasa-tech-contributes-to-soft-moon-landing-agency-science-underway/',
    published: '2024-02-23',
    accessed: '2026-12-04',
  },
  {
    // Firefly Aerospace's Blue Ghost Mission 1 landed on 2 March 2025 in Mare Crisium with
    // 10 NASA science and technology instruments, under NASA's CLPS initiative.
    id: 'nasa-blue-ghost-mission-1-landing',
    title: 'Blue Ghost Lands on Moon',
    publisher: 'NASA',
    url: 'https://www.nasa.gov/image-article/blue-ghost-lands-on-moon/',
    published: '2025-03-04',
    accessed: '2026-12-04',
  },
  {
    // Artemis I: uncrewed lunar flight test launched 16 November 2022 (25 days, 10 hours,
    // 53 minutes); its success led to Artemis II, which sent four astronauts around the Moon in 2026.
    id: 'nasa-artemis-i-mission',
    title: 'Artemis I',
    publisher: 'NASA',
    url: 'https://www.nasa.gov/mission/artemis-i/',
    accessed: '2026-12-04',
  },
  {
    // Artemis II launched 1 April 2026, splashed down 10 April 2026; crew Wiseman, Glover,
    // Koch (NASA) and Hansen (CSA); 252,756 miles from Earth at farthest, farther than any
    // humans before; first astronauts to travel to the Moon in more than half a century.
    id: 'nasa-artemis-ii-return-2026',
    title: 'NASA Welcomes Record-Setting Artemis II Moonfarers Back to Earth',
    publisher: 'NASA',
    url: 'https://www.nasa.gov/news-release/nasa-welcomes-record-setting-artemis-ii-moonfarers-back-to-earth/',
    published: '2026-04-10',
    accessed: '2026-12-04',
  },
  {
    // Page last updated 2026-11-19. Moon Base near the Moon's South Pole; infrastructure for an
    // enduring human presence on the lunar surface; first crewed Artemis landing in 2028 (on
    // Artemis IV; Artemis III in 2027 is a test in low Earth orbit); Mars as the horizon goal
    // for human exploration.
    id: 'nasa-artemis-moon-to-mars',
    title: "Moon to Mars | NASA's Artemis Program",
    publisher: 'NASA',
    url: 'https://www.nasa.gov/humans-in-space/artemis/',
    accessed: '2026-12-04',
  },
  {
    // Page last updated 2026-02-12. A 2018 analysis of Moon Mineralogy Mapper (M3) data,
    // from India's Chandrayaan-1, confirmed water ice in permanently shadowed regions.
    id: 'nasa-moon-water-and-ices',
    title: 'Water & Ices on the Moon',
    publisher: 'NASA Science',
    url: 'https://science.nasa.gov/moon/moon-water-and-ices/',
    accessed: '2026-12-04',
  },
  {
    // GCOS currently defines 55 essential climate variables; two-thirds (38) are measured
    // exclusively or largely from space; ESA's Climate Change Initiative addresses 27 of 38.
    id: 'esa-cci-climate-challenge-ecvs',
    title: 'The Climate Challenge',
    publisher: 'European Space Agency (ESA) Climate Change Initiative',
    url: 'https://climate.esa.int/en/The-climate-challenge/',
    accessed: '2026-12-04',
  },
  {
    // OSIRIS-REx returned 121.6 grams of asteroid Bennu on 24 September 2023: largest asteroid
    // sample ever collected in space, over twice the requirement; at least 70% preserved for
    // further research and available to the global scientific community.
    id: 'nasa-osiris-rex-bulk-sample-mass',
    title: 'NASA Announces OSIRIS-REx Bulk Sample Mass',
    publisher: 'NASA Science (OSIRIS-REx blog)',
    url: 'https://science.nasa.gov/blogs/osiris-rex/2024/02/15/nasa-announces-osiris-rex-bulk-sample-mass/',
    published: '2024-02-15',
    accessed: '2026-12-04',
  },
];
