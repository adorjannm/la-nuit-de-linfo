/**
 * Gallery 02, Society: "The Human Forum". Four decision-relevant exhibits, S1–S4: how humanity
 * connects (S1), works (S2), travels (S3) and learns (S4). Three are past achievements
 * (2006–2025); S4 is the present (2026) exhibit.
 *
 * Content rules (PRODUCT_SPEC.md and the V2 exhibit contract):
 * - Every figure appears in a source listed in `src/content/sources/society.ts`; the comment
 *   above each source names the figures it backs.
 * - Effects describe what happened up to 2026. No 2046 consequences, weights, scores or
 *   recommendations: the central impact model owns those.
 * - Each exhibit gives the visitor both sides, so they can decide for themselves which path they
 *   would deprioritize. Deprioritizing never erases history.
 */

// TODO(integration): import these from '@/domain/exhibits' once the V2 foundation
// (feat/d1-v2-exhibit-foundation) is merged, and delete the local declarations below.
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
  era: 'past' | 'present';
  title: string;
  period: string;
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

export const societyExhibits: readonly MuseumExhibit[] = [
  {
    id: 'S1',
    galleryId: 'society',
    era: 'past',
    title: 'Social Media',
    period: '2006–2025',
    summary:
      'Social networks turned billions of people into publishers, audiences and communities, and raised hard questions about well-being and public debate.',
    past:
      'In 2006, social networking was still young. Smartphones and mobile internet then put them in everyone’s pocket. By the start of 2025, DataReportal counted 5.24 billion active social media user identities, equal to more than 60% of the world’s population. These are accounts, not people, so they may not match the number of individual users exactly. Along the way, social platforms changed how people keep in touch, find news, share creative work and organise around causes.',
    present:
      'Social platforms are now a main place where people meet friends, follow creators, discuss politics and discover culture from other countries. Research shows both sides. In a 2022 Pew Research Center survey of US teens aged 13 to 17, 80% said social media makes them feel more connected to their friends’ lives, 71% said it gives them a place to show their creative side, and 67% said it gives them people who can support them through tough times. In the same survey, 38% felt overwhelmed by drama and 23% felt worse about their own life. In Europe, the WHO’s survey of almost 280,000 young people aged 11, 13 and 15 found that problematic social media use, a pattern with addiction-like symptoms, rose from 7% in 2018 to 11% in 2022, and was higher among girls (13%) than boys (9%). Misinformation, online harassment and polarised debate are widely discussed concerns.',
    positiveEffects: [
      {
        galleryId: 'culture',
        kind: 'direct',
        text: 'Gives artists, writers and creators direct access to audiences, and lets people discover music, language, humour and traditions from other cultures.',
      },
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Connects people across distance: families, diasporas, friends and communities of interest keep in touch and organise, and many young people say it helps them find support.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'health',
        kind: 'conditional',
        text: 'Problematic, addiction-like use is rising among adolescents in Europe, and some young people report feeling worse about their own lives. Heavy use is not automatically harmful: the WHO found that heavy but non-problematic users reported stronger peer support.',
      },
      {
        galleryId: 'society',
        kind: 'conditional',
        text: 'Misinformation, harassment and polarised debate can spread quickly through platforms designed to hold attention.',
      },
    ],
    compromise:
      'Social media connects people and gives culture new audiences, but some patterns of use are linked to poorer well-being and divided debate. Slowing its growth after 2026 might leave more room for healthier digital habits, but it would also shrink the reach that creators and communities now rely on. Mental health and polarisation have many causes, so neither path solves them on its own.',
    sourceIds: ['datareportal-digital-2025-social', 'pew-teens-social-media-2022', 'who-europe-teens-screens-2024'],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'S2',
    galleryId: 'society',
    era: 'past',
    title: 'The Gig Economy',
    period: '2010–2025',
    summary:
      'Smartphone apps matched people with rides, deliveries and freelance tasks in minutes, creating flexible work and convenient services, often without the protections of a regular job.',
    past:
      'During the 2010s, apps began to match customers with drivers, couriers, cleaners and freelancers on demand, and set prices, routes and ratings with algorithms. The International Labour Organization found that the number of digital labour platforms grew five-fold worldwide in the decade to 2020. Some platforms work on location, such as ride-hailing and food delivery; others are online, such as translation, design or data tasks done from home.',
    present:
      'The World Bank estimates that the gig economy accounts for up to 12% of the global labour market, and that social protection for these workers is still lacking. The ILO reported that half of online platform workers earn less than US$2 an hour, and that many face irregular work and income and lack access to social protection, freedom of association and collective bargaining. Rules are changing. The European Union’s Platform Work Directive of 2024 says a contract should be legally presumed to be an employment relationship when the facts show that a platform controls and directs the work, and that presumption applies from 2 December 2026. It also responds to the problem that workers often do not know why automated systems take decisions about them.',
    positiveEffects: [
      {
        galleryId: 'technology',
        kind: 'direct',
        text: 'Made on-demand digital services, matching algorithms and app-based logistics part of everyday life in many cities.',
      },
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Offers flexible ways to earn, including for people who need to fit work around study or care, and convenient access to transport, food and services.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Earnings can be low and unpredictable, and in some business models workers have little access to social protection or collective bargaining.',
      },
    ],
    compromise:
      'Platform work brings convenience and flexible income, but in some business models the risks of an unstable income fall on the workers themselves. Deprioritizing its expansion after 2026 could open space for more secure forms of work, but secure jobs would still need other policies and business models, and fewer on-demand services would be built. Whether a platform job is precarious depends on rules and contracts, not only on the technology.',
    sourceIds: ['ilo-weso-2021-platforms', 'world-bank-online-gig-work-2023', 'eu-platform-work-directive-2024'],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'S3',
    galleryId: 'society',
    era: 'past',
    title: 'Affordable Aviation',
    period: '2006–2025',
    summary:
      'Low-cost airlines and cheaper fares helped turn flying into a common way to study, work, visit family and see the world, at a growing cost to the climate.',
    past:
      'Low-cost airlines cut fares by filling planes, turning them around quickly and charging separately for extras, and helped flying spread to many more travellers. World Bank data count about 2.1 billion air passengers in 2006 and about 4.5 billion in 2019, before the COVID-19 pandemic grounded much of the world’s fleet. Each passenger counted is one journey, not one person.',
    present:
      'Air travel has recovered: the International Civil Aviation Organization’s preliminary figures show 4.7 billion passengers on scheduled flights in 2024, 7.9% more than in 2023. Flights carry students to exchanges, workers to jobs, tourists to new places and families back to each other. Flying is still unevenly shared: a 2020 study found that only 11% of the world’s population flew in 2018, and that the most frequent fliers, 1% of the world, caused more than half of the CO₂ from passenger flights. Aviation produced about 2.5% of global CO₂ emissions in 2019. Counting the warming effect of contrails and other non-CO₂ effects, it has contributed around 4% of global warming to date. At its 41st Assembly in 2022, ICAO adopted an aspirational goal of net-zero carbon emissions from international aviation by 2050.',
    positiveEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Makes international travel affordable for many more people: study abroad, work opportunities, tourism and visits to family and friends across borders.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'planet',
        kind: 'direct',
        text: 'Adds greenhouse gas emissions, about 2.5% of global CO₂ in 2019, plus non-CO₂ warming from contrails.',
      },
    ],
    compromise:
      'Cheap flights opened the world to millions of people, and every flight adds to the warming of the planet. Deprioritizing affordable aviation after 2026 would avoid additional aviation emissions, but international travel would become harder to afford, especially for people who fly rarely to study, work or see their families.',
    sourceIds: ['world-bank-air-passengers', 'icao-annual-report-2024', 'lund-gossling-humpe-2020', 'owid-aviation-emissions', 'icao-ltag'],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'S4',
    galleryId: 'society',
    era: 'present',
    title: 'Digital Education',
    period: '2008–2026',
    summary:
      'Online courses, digital classrooms and now AI tutors bring knowledge to anyone with a connection, but standardized platforms can crowd out local languages and ways of teaching.',
    past:
      'Free online courses and video lessons grew through the late 2000s. In 2012, Harvard and MIT announced edX, a not-for-profit partnership that would offer online courses and release its learning platform as open-source software. The COVID-19 pandemic then made remote learning a necessity: UNESCO says the pandemic affected more than 1.6 billion students and youth. Many could not follow online. UNICEF and the ITU reported in 2020 that two-thirds of the world’s school-age children, 1.3 billion aged 3 to 17, had no internet connection at home, and UNESCO found that the rapid shift to online learning left out at least half a billion students.',
    present:
      'In 2026, learning platforms, video lessons and AI-assisted tutoring are part of many classrooms and homes, and can adapt exercises to each learner’s pace. Evidence is still catching up: UNESCO’s 2023 Global Education Monitoring Report warns that rigorous evidence of technology’s added value in learning is lacking, that only 16% of countries guarantee data privacy in education by law, and that 92% of the material in one major global library of open educational resources is in English. UNESCO estimates that 40% of the world’s population does not access education in a language they understand, and its guidance on generative AI proposes an age limit for children’s independent conversations with AI platforms.',
    positiveEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Widens access to knowledge for people who can connect, including adults who return to learning, and allows flexible, sometimes personalised, study.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'culture',
        kind: 'conditional',
        text: 'Standardized platforms and content, much of it in English, can leave little room for local languages, traditions and community knowledge.',
      },
    ],
    compromise:
      'Digital platforms can bring education to far more people, but one-size-fits-all content can sideline local languages and ways of learning. Deprioritizing the standardized expansion of digital education from 2026 would give more space to local educational and cultural practices, but accessible education might spread more slowly. The choice is about how education expands, not about anyone’s right to learn.',
    sourceIds: [
      'mit-news-edx-2012',
      'unesco-covid-education',
      'unicef-itu-home-internet-2020',
      'unesco-gem-2023-technology',
      'unesco-language-education-2016',
      'unesco-genai-guidance-2023',
    ],
    assetIds: [],
    status: 'published',
  },
];

/** The gallery's closing reflection, shown on the forum's central inscription. */
export const SOCIETY_REFLECTION =
  'Humanity has created unprecedented ways to connect, work and learn. The challenge is ensuring that these opportunities do not come at an unacceptable cost.';
