import type { Source } from '@/domain/types';

/**
 * Sources for The Human Mind gallery (D6). Same rules as `planet.ts`: only primary or
 * reputable institutional sources, and every figure quoted in an exhibit must appear in
 * the linked document. The comment above each source lists the figures it backs.
 */
export const humanMindSources: Source[] = [
  {
    // 2012 deep convolutional network (Krizhevsky, Sutskever, Hinton): 60 million parameters,
    // 650,000 neurons, 1,000 classes, about 1.2 million training images, GPU training. Links to
    // the published paper; the older abstract page on the same site gives different figures.
    id: 'neurips-2012-krizhevsky-imagenet',
    title: 'ImageNet Classification with Deep Convolutional Neural Networks',
    publisher: 'Advances in Neural Information Processing Systems 25 (NIPS 2012)',
    url: 'https://papers.nips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf',
    published: '2012',
    accessed: '2026-12-04',
  },
  {
    // 2018 Turing Award (announced 27 March 2019) to Bengio, Hinton and LeCun for breakthroughs
    // that made deep neural networks a critical component of computing; in the 2012 ImageNet
    // competition, Hinton and his students almost halved the error rate for object recognition;
    // breakthroughs in computer vision, speech recognition, natural language processing.
    // acm.org refuses automated fetches; the identical release was read in full at
    // https://www.eurekalert.org/news-releases/508417.
    id: 'acm-turing-award-2018',
    title: 'Fathers of the Deep Learning Revolution Receive ACM A.M. Turing Award',
    publisher: 'Association for Computing Machinery (ACM)',
    url: 'https://www.acm.org/media-center/2019/march/turing-award-2018',
    published: '2019-03-27',
    accessed: '2026-12-04',
  },
  {
    // 2024 Nobel Prize in Physics to John Hopfield and Geoffrey Hinton for foundational
    // discoveries and inventions that enable machine learning with artificial neural networks.
    id: 'nobel-physics-2024-press-release',
    title: 'Press release: The Nobel Prize in Physics 2024',
    publisher: 'The Royal Swedish Academy of Sciences (NobelPrize.org)',
    url: 'https://www.nobelprize.org/prizes/physics/2024/press-release/',
    published: '2024-10-08',
    accessed: '2026-12-04',
  },
  {
    // 2024 Nobel Prize in Chemistry: one half to David Baker (computational protein design), the
    // other half jointly to Demis Hassabis and John Jumper (protein structure prediction);
    // AlphaFold2 presented in 2020; structures of virtually all the 200 million proteins
    // researchers have identified.
    id: 'nobel-chemistry-2024-press-release',
    title: 'Press release: The Nobel Prize in Chemistry 2024',
    publisher: 'The Royal Swedish Academy of Sciences (NobelPrize.org)',
    url: 'https://www.nobelprize.org/prizes/chemistry/2024/press-release/',
    published: '2024-10-09',
    accessed: '2026-12-04',
  },
  {
    // Generative AI reached 53% adoption within three years, faster than the PC or the
    // internet (US survey data, see the economy chapter below); adoption correlates strongly
    // with GDP per capita; organisational adoption 88%; documented AI incidents rose to 362 in
    // 2025, up from 233 in 2024. Release date (13 April 2026) taken from the HAI news article.
    id: 'stanford-ai-index-2026',
    title: 'The 2026 AI Index Report',
    publisher: 'Stanford Institute for Human-Centered Artificial Intelligence (HAI)',
    url: 'https://hai.stanford.edu/ai-index/2026-ai-index-report',
    published: '2026-04',
    accessed: '2026-12-04',
  },
  {
    // Figure 4.3.9: generative AI reached approximately 53% adoption within three years of its
    // mass-market introduction (2022, the year ChatGPT was released), faster than the PC or the
    // internet; the RPS and CPS survey samples are individuals aged 18–64 (US data, Bick et al.).
    // 88% of surveyed organisations use AI in at least one business function (2025, up from
    // 78%); global private AI investment $344.7 billion in 2025.
    id: 'stanford-ai-index-2026-economy',
    title: 'AI Index Report 2026, Chapter 4: Economy',
    publisher: 'Stanford Institute for Human-Centered Artificial Intelligence (HAI)',
    url: 'https://hai.stanford.edu/assets/files/ai_index_report_2026_chapter_4_economy.pdf',
    published: '2026-04',
    accessed: '2026-12-04',
  },
  {
    // Private AI investment $344.7 billion in 2025; AI-related publications in the natural,
    // physical and life sciences up 26% to 28% year over year; first end-to-end AI weather
    // forecasting pipeline; Foundation Model Transparency Index average fell to 40 from 58.
    id: 'stanford-hai-ai-index-2026-takeaways',
    title: 'Inside the AI Index: 12 Takeaways from the 2026 Report',
    publisher: 'Stanford Institute for Human-Centered Artificial Intelligence (HAI)',
    url: 'https://hai.stanford.edu/news/inside-the-ai-index-12-takeaways-from-the-2026-report',
    published: '2026-04-13',
    accessed: '2026-12-04',
  },
  {
    // First comprehensive legal framework on AI worldwide; in force 1 August 2024, applicable
    // 2 August 2026 with exceptions; prohibitions and AI literacy from 2 February 2025; GPAI
    // obligations from 2 August 2025; nine prohibited practices incl. social scoring; AI Omnibus
    // in force 27 July 2026: high-risk rules in certain sensitive areas from 2 December 2027,
    // high-risk AI in regulated products from 2 August 2028. Page last updated 27 November 2026.
    id: 'ec-eu-ai-act',
    title: 'AI Act',
    publisher: 'European Commission (Shaping Europe’s digital future)',
    url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai',
    published: '2026-11-27',
    accessed: '2026-12-04',
  },
  {
    // Open access to over 260 million predictions (the background section says over 200 million
    // entries), so exhibits say "more than 200 million"; developed by Google DeepMind and
    // EMBL-EBI; CC-BY-4.0 for academic and commercial use.
    id: 'embl-ebi-alphafold-db',
    title: 'AlphaFold Protein Structure Database',
    publisher: 'EMBL-EBI and Google DeepMind',
    url: 'https://alphafold.ebi.ac.uk/',
    accessed: '2026-12-04',
  },
  {
    // Second edition, 3 February 2026; chaired by Yoshua Bengio; over 100 independent experts;
    // nominees from more than 30 countries and international organisations; current techniques
    // reduce failure rates, but not to the level required in many high-stakes settings.
    id: 'international-ai-safety-report-2026',
    title: '2026 Report: Executive Summary',
    publisher: 'International AI Safety Report',
    url: 'https://internationalaisafetyreport.org/publication/2026-report-executive-summary',
    published: '2026-02-03',
    accessed: '2026-12-04',
  },
  {
    // Human-centred approach; mandatory protection of data privacy; an age limit for independent
    // conversations with generative AI platforms. Page last updated 16 January 2026.
    id: 'unesco-genai-education-guidance-2023',
    title: 'Guidance for generative AI in education and research',
    publisher: 'UNESCO',
    url: 'https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research',
    published: '2023-09-07',
    accessed: '2026-12-04',
  },
];
