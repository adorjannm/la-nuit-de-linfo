import type { Source } from '@/domain/types';

/**
 * Sources for the Culture gallery, "The Living Archive" (C1–C4). One file per gallery avoids
 * merge conflicts between content owners; `src/content/sources/index.ts` merges them.
 * Every source below was opened and checked on 2026-12-04, and each fact the exhibits state
 * appears on the linked page. Figures that could not be checked (streaming revenue shares,
 * city access fees) are deliberately left out of the exhibit text.
 */
export const cultureSources: Source[] = [
  // C1 — Digital Streaming
  {
    id: 'spotify-about',
    title: 'About Spotify',
    publisher: 'Spotify',
    url: 'https://newsroom.spotify.com/company-info/',
    accessed: '2026-12-04',
  },
  {
    id: 'youtube-gangnam-style-billion',
    title: 'Gangnam Style Makes YouTube History: First Video to Hit 1 Billion Views',
    publisher: 'YouTube Official Blog',
    url: 'https://blog.youtube/news-and-events/ytvev',
    published: '2012-12-21',
    accessed: '2026-12-04',
  },
  {
    id: 'box-office-mojo-2023-worldwide',
    title: '2023 Worldwide Box Office',
    publisher: 'Box Office Mojo (IMDbPro)',
    url: 'https://www.boxofficemojo.com/year/world/2023/',
    accessed: '2026-12-04',
  },
  {
    id: 'gov-uk-music-streaming',
    title: "The government's work on music streaming",
    publisher: 'UK Department for Culture, Media and Sport and Intellectual Property Office',
    url: 'https://www.gov.uk/guidance/the-governments-work-on-music-streaming',
    published: '2023-02-09',
    accessed: '2026-12-04',
  },
  // C2 — Mass Cultural Tourism
  {
    id: 'un-tourism-2024-recovery',
    title: 'International tourism recovers pre-pandemic levels in 2024',
    publisher: 'UN Tourism',
    url: 'https://www.untourism.int/news/international-tourism-recovers-pre-pandemic-levels-in-2024',
    published: '2025-01-21',
    accessed: '2026-12-04',
  },
  // C3 — AI-Generated Art
  {
    id: 'arxiv-generative-adversarial-networks',
    title: 'Generative Adversarial Networks (Goodfellow et al.)',
    publisher: 'arXiv',
    url: 'https://arxiv.org/abs/1406.2661',
    published: '2014-06-10',
    accessed: '2026-12-04',
  },
  {
    id: 'openai-dall-e-2',
    title: 'DALL·E 2',
    publisher: 'OpenAI',
    url: 'https://openai.com/index/dall-e-2/',
    published: '2022',
    accessed: '2026-12-04',
  },
  {
    id: 'stability-stable-diffusion-release',
    title: 'Stable Diffusion Public Release',
    publisher: 'Stability AI',
    url: 'https://stability.ai/news-updates/stable-diffusion-public-release',
    published: '2022-08',
    accessed: '2026-12-04',
  },
  {
    id: 'us-copyright-office-ai',
    title: 'Copyright and Artificial Intelligence',
    publisher: 'U.S. Copyright Office',
    url: 'https://www.copyright.gov/ai/',
    published: '2025-01-29',
    accessed: '2026-12-04',
  },
  {
    id: 'eu-ai-act',
    title: 'Regulation (EU) 2024/1689 laying down harmonised rules on artificial intelligence (Artificial Intelligence Act)',
    publisher: 'Official Journal of the European Union (EUR-Lex)',
    url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
    published: '2024-06-13',
    accessed: '2026-12-04',
  },
  // C4 — Digital Cultural Archives
  {
    id: 'un-news-ich-convention-2006',
    title: 'UN treaty to protect oral traditions enters into force',
    publisher: 'UN News',
    url: 'https://news.un.org/en/story/2006/04/175972',
    published: '2006-04-21',
    accessed: '2026-12-04',
  },
  {
    id: 'un-news-museums-pandemic',
    title: 'Museums must not be overlooked in pandemic recovery, UNESCO chief warns',
    publisher: 'UN News',
    url: 'https://news.un.org/en/story/2021/04/1089692',
    published: '2021-04-13',
    accessed: '2026-12-04',
  },
  {
    id: 'unesco-indigenous-languages-decade',
    title: 'Indigenous Languages Decade (2022–2032)',
    publisher: 'UNESCO',
    url: 'https://www.unesco.org/en/decades/indigenous-languages',
    accessed: '2026-12-04',
  },
  {
    id: 'british-library-cyber-attack',
    title: 'Cyber-attack recovery update',
    publisher: 'The British Library',
    url: 'https://www.bl.uk/cyber-incident/',
    accessed: '2026-12-04',
  },
  {
    id: 'dpc-preservation-handbook',
    title: 'Digital Preservation Handbook, 2nd edition',
    publisher: 'Digital Preservation Coalition',
    url: 'https://www.dpconline.org/handbook',
    published: '2015',
    accessed: '2026-12-04',
  },
];
