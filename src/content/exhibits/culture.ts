/*
 * Gallery 05 — Culture: "The Living Archive". The four decision-relevant exhibits C1–C4.
 *
 * Each exhibit shows its history (2006–2025) and its present (2026), what it gives and what it
 * costs, and the compromise between them. Nothing here reveals a 2046 future, a weight, a score
 * or an elimination control: the central impact model (`src/domain/impact-model.ts`, owned by
 * the integrator) turns these effects into numbers. Effect text describes effects up to 2026.
 *
 * Every factual claim is backed by a source in `src/content/sources/culture.ts`. Cultural
 * identity, linguistic diversity and artistic freedom are never the thing being traded away:
 * each exhibit is a specific way of developing culture, not culture itself.
 */

// TODO(integration): import these types from '@/domain/exhibits' once the V2 exhibit
// foundation (feat/d1-v2-exhibit-foundation) is merged, then delete this local copy.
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
  /** Three past (2006–2025) exhibits and one present (2026) exhibit per gallery. */
  era: 'past' | 'present';
  title: string;
  period: string;
  /** One or two plain-text sentences: the plaque, and the room's text alternative. */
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

export const cultureExhibits: readonly MuseumExhibit[] = [
  {
    id: 'C1',
    galleryId: 'culture',
    era: 'past',
    title: 'Digital Streaming',
    period: '2008–2025',
    summary:
      'Headphones, a cassette player and a phone trace how music and film moved from objects you owned to vast catalogues you stream. Access became cheap and global, while the money became harder to share fairly.',
    past:
      'Spotify launched in 2008, and within a few years music and then film moved from discs and downloads to subscription catalogues. Streaming also made culture travel at a new speed: in December 2012 PSY\'s "Gangnam Style" became the first video to pass one billion views on YouTube, and in 2023 Barbie became the highest-grossing film worldwide, carried by a global online audience.',
    present:
      'In 2026 most people reach music, film and series through a handful of platforms. A song or a film from almost anywhere can find listeners everywhere. How the money is shared is still contested: the UK Parliament\'s culture committee examined the economics of music streaming in 2021, and the UK government has since worked with the industry on measures to improve creators\' earnings.',
    positiveEffects: [
      {
        galleryId: 'culture',
        kind: 'direct',
        text: 'Affordable access to enormous music and film collections, global audiences for creators from small scenes, and easier discovery of unfamiliar genres and languages.',
      },
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Cheap, convenient entertainment for people of most incomes, on devices they already own.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'culture',
        kind: 'direct',
        text: 'Revenue is unevenly shared and concentrated in a few platforms and rights holders, and many creators say they receive a small share of what their work earns.',
      },
      {
        galleryId: 'society',
        kind: 'conditional',
        text: 'Many working musicians cannot live from streaming income alone, adding to economic insecurity in creative jobs.',
      },
    ],
    compromise:
      'Streaming opened the world\'s music and film to almost everyone, but it shaped how creators are paid and who controls distribution. Slowing it might leave room for other ways of releasing and funding art, yet it would make entertainment less affordable and convenient, and it would not by itself raise artists\' earnings.',
    sourceIds: ['spotify-about', 'youtube-gangnam-style-billion', 'box-office-mojo-2023-worldwide', 'gov-uk-music-streaming'],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'C2',
    galleryId: 'culture',
    era: 'past',
    title: 'Mass Cultural Tourism',
    period: '2006–2025',
    summary:
      'A miniature historic city sits inside streams of tiny moving lights, one for every flow of visitors. Travel opened heritage to millions and funded local work, but crowds strain old streets and the communities who live in them.',
    past:
      'Between 2006 and 2019 cheaper flights, online booking and short-stay rentals turned cultural travel into a mass activity. Historic centres, museums and World Heritage sites drew record crowds. The pandemic stopped international travel in 2020, and by 2024 about 1.4 billion international tourist trips were made again, around 99% of the level before the pandemic.',
    present:
      'In 2026 tourism carries cultural exchange and supports many jobs, from guides and hosts to craftspeople and restorers. In the busiest places it also brings overcrowding, wear on fragile buildings, rising rents and the loss of everyday local life. Some destinations have started to spread, time or limit visits. Responsible tourism, which respects residents and sites, is different from simply attracting more visitors.',
    positiveEffects: [
      {
        galleryId: 'culture',
        kind: 'direct',
        text: 'Millions of people meet heritage, languages and traditions first-hand, and visitor income helps maintain monuments and museums.',
      },
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Employment and income for local businesses, hosts, guides and artisans, including in regions with few other industries.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'culture',
        kind: 'direct',
        text: 'Crowds wear down historic buildings and sites, and local cultural life is pushed out of the busiest centres.',
      },
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Overcrowding and housing pressure in historic cities make daily life harder for the people who live there.',
      },
    ],
    compromise:
      'Cultural travel spreads understanding and income, but excessive tourism can damage the very places people travel to see. Slowing it might ease the pressure on heritage and local communities, at the cost of jobs and income that many places depend on. The real question is how much, where, and in which form.',
    sourceIds: ['un-tourism-2024-recovery'],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'C3',
    galleryId: 'culture',
    era: 'present',
    title: 'AI-Generated Art',
    period: '2022–2026',
    summary:
      'An artist\'s studio sets brushes and a palette beside a drawing tablet and a generative image that forms out of noise. New creative tools arrived fast, along with hard questions about consent, credit and livelihoods.',
    past:
      'Research on generative models goes back at least to the generative adversarial networks of 2014. In 2022 the technology reached the public: OpenAI introduced DALL·E 2, and Stable Diffusion was released as an openly downloadable model, so anyone could turn a text prompt into an image. Tools for music, voice and video followed.',
    present:
      'In 2026 many artists, designers and amateurs use generative tools for sketching, variation and production, and some build new art forms around them. The debate is open: the U.S. Copyright Office has examined whether AI outputs can be protected and how training data is used, and the EU\'s 2024 AI Act requires providers of general-purpose models to respect copyright and summarise their training content. Many artists object that their work was used without consent, credit or payment.',
    positiveEffects: [
      {
        galleryId: 'culture',
        kind: 'direct',
        text: 'New forms of artistic experimentation, and lower barriers for people who want to create images, music or video without years of technical training.',
      },
      {
        galleryId: 'technology',
        kind: 'direct',
        text: 'New creative tools and workflows, and a fast-moving field of creative AI research and products.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'culture',
        kind: 'direct',
        text: 'Artists\' work can be used to train models without their permission, and questions of originality and authorship remain unsettled.',
      },
      {
        galleryId: 'society',
        kind: 'conditional',
        text: 'Cheap generated images, voices and music can undercut paid commissions, putting pressure on illustrators, voice actors and other creative workers.',
      },
    ],
    compromise:
      'Generative tools widen who can create and how, but they rest on other people\'s work and can disrupt creative livelihoods. Slowing this specific use of AI might ease pressure on human artists and on questions of creative identity, while giving up creative tools and the development that comes with them. This exhibit concerns creative uses only; the computing infrastructure behind AI belongs to the Technology gallery.',
    sourceIds: ['arxiv-generative-adversarial-networks', 'openai-dall-e-2', 'stability-stable-diffusion-release', 'us-copyright-office-ai', 'eu-ai-act'],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'C4',
    galleryId: 'culture',
    era: 'past',
    title: 'Digital Cultural Archives',
    period: '2006–2025',
    summary:
      'A reconstructed vase, half solid and half laser-scan lines, stands beside an archive terminal. Digitising heritage protects fragile records and opens them to the world, but every file has to be stored, secured and maintained for good.',
    past:
      'In April 2006 the UNESCO Convention for the Safeguarding of the Intangible Cultural Heritage entered into force, recognising living heritage such as oral traditions, music, crafts and festivals. In 2020 nearly 90% of the world\'s museums closed during the pandemic, and many turned to online collections and virtual visits to reach their public. Archives, libraries and museums scanned objects in 3D, digitised documents and recorded endangered languages.',
    present:
      'In 2026 digital archives, virtual museums and 3D scans let anyone study objects and records held far away, and recordings help communities keep and revitalise their languages; the United Nations has declared 2022–2032 the International Decade of Indigenous Languages. Keeping all of this alive is demanding: digital files need active management to stay readable, and the British Library\'s 2023 cyber-attack showed how exposed cultural institutions can be.',
    positiveEffects: [
      {
        galleryId: 'culture',
        kind: 'direct',
        text: 'Historical and cultural knowledge is preserved, reachable across borders, and protected against the loss of fragile originals and vulnerable records.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'technology',
        kind: 'resource',
        text: 'Digital collections need storage, format migration and maintenance for as long as they exist, which ties up infrastructure and specialist staff.',
      },
      {
        galleryId: 'technology',
        kind: 'conditional',
        text: 'Online archives are exposed to cyber-attacks, so institutions must keep paying for security and recovery.',
      },
    ],
    compromise:
      'Digital archives make memory more durable and more open, but only as long as someone keeps paying to store, migrate and protect them. Slowing new digitisation might free infrastructure and maintenance budgets, while leaving more of the world\'s heritage fragile and out of reach.',
    sourceIds: [
      'un-news-ich-convention-2006',
      'un-news-museums-pandemic',
      'unesco-indigenous-languages-decade',
      'british-library-cyber-attack',
      'dpc-preservation-handbook',
    ],
    assetIds: [],
    status: 'published',
  },
];

/** Final reflection of the gallery, shown at Voices of Identity. */
export const CULTURE_REFLECTION =
  'Culture is what humanity remembers, expresses and passes on. Every new way of sharing our identity also changes the conditions under which it survives.';
