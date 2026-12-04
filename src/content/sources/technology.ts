import type { Source } from '@/domain/types';

/**
 * Sources for the Technology gallery, "The Innovation Engine" (exhibits T1–T4, D6).
 * One file per gallery avoids merge conflicts between content owners; `./index.ts` merges them.
 * Every figure quoted in `src/content/exhibits/technology.ts` appears in the linked document.
 * URLs and figures were checked on 2026-12-04.
 */
export const technologySources: Source[] = [
  // T1 — AI data centres
  {
    id: 'neurips-alexnet-2012',
    title: 'ImageNet Classification with Deep Convolutional Neural Networks',
    publisher: 'Advances in Neural Information Processing Systems 25 (NeurIPS 2012)',
    url: 'https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html',
    published: '2012-12',
    accessed: '2026-12-04',
  },
  {
    id: 'nature-alphago-2016',
    title: 'Mastering the game of Go with deep neural networks and tree search',
    publisher: 'Nature 529, 484–489',
    url: 'https://www.nature.com/articles/nature16961',
    published: '2016-01-27',
    accessed: '2026-12-04',
  },
  {
    id: 'sciencenews-alphago-lee-sedol-2016',
    title: 'Computer program bests world champion 4-1 in strategy game Go',
    publisher: 'Science News',
    url: 'https://www.sciencenews.org/blog/science-ticker/computer-program-bests-world-champion-4-1-strategy-game-go',
    published: '2016-03-15',
    accessed: '2026-12-04',
  },
  {
    id: 'openai-chatgpt-2022',
    title: 'Introducing ChatGPT',
    publisher: 'OpenAI',
    url: 'https://openai.com/index/chatgpt/',
    published: '2022-11-30',
    accessed: '2026-12-04',
  },
  {
    id: 'nobel-chemistry-2024',
    title: 'The Nobel Prize in Chemistry 2024 — Press release',
    publisher: 'The Royal Swedish Academy of Sciences (NobelPrize.org)',
    url: 'https://www.nobelprize.org/prizes/chemistry/2024/press-release/',
    published: '2024-10-09',
    accessed: '2026-12-04',
  },
  {
    id: 'iea-energy-and-ai-demand-2025',
    title: 'Energy and AI — Energy demand from AI',
    publisher: 'International Energy Agency (IEA)',
    url: 'https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai',
    published: '2025',
    accessed: '2026-12-04',
  },
  {
    id: 'lbnl-us-data-centers-2024',
    title: '2024 United States Data Center Energy Usage Report',
    publisher: 'Lawrence Berkeley National Laboratory',
    url: 'https://eta-publications.lbl.gov/publications/2024-lbnl-data-center-energy-usage-report',
    published: '2024-12',
    accessed: '2026-12-04',
  },
  {
    id: 'google-ai-inference-footprint-2025',
    title: 'Measuring the environmental impact of delivering AI at Google Scale',
    publisher: 'Google (arXiv:2508.15734)',
    url: 'https://arxiv.org/abs/2508.15734',
    published: '2025-08',
    accessed: '2026-12-04',
  },

  // T2 — Smartphones
  {
    id: 'apple-iphone-2007',
    title: 'Apple Reinvents the Phone with iPhone',
    publisher: 'Apple Newsroom',
    url: 'https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/',
    published: '2007-01-09',
    accessed: '2026-12-04',
  },
  {
    id: 'gsma-somic-2025',
    title: 'The State of Mobile Internet Connectivity 2025',
    publisher: 'GSMA',
    url: 'https://www.gsma.com/somic/the-state-of-mobile-internet-connectivity-2025/',
    published: '2025-09',
    accessed: '2026-12-04',
  },
  {
    id: 'worldbank-findex-2025',
    title: 'The Global Findex Database 2025',
    publisher: 'World Bank',
    url: 'https://www.worldbank.org/en/publication/globalfindex',
    published: '2025-07',
    accessed: '2026-12-04',
  },
  {
    id: 'jama-pediatrics-media-sleep-2016',
    title: 'Association Between Portable Screen-Based Media Device Access or Use and Sleep Outcomes: A Systematic Review and Meta-analysis',
    publisher: 'JAMA Pediatrics 170(12), 1202–1208',
    url: 'https://doi.org/10.1001/jamapediatrics.2016.2341',
    published: '2016-10',
    accessed: '2026-12-04',
  },
  {
    id: 'who-physical-activity-guidelines-2020',
    title: '2020 WHO guidelines on physical activity and sedentary behaviour for children and adolescents aged 5–17 years: summary of the evidence',
    publisher: 'International Journal of Behavioral Nutrition and Physical Activity (World Health Organization guideline team)',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7691077/',
    published: '2020-11',
    accessed: '2026-12-04',
  },

  // T3 — Facial recognition
  {
    id: 'cvpr-deepface-2014',
    title: 'DeepFace: Closing the Gap to Human-Level Performance in Face Verification',
    publisher: 'IEEE Conference on Computer Vision and Pattern Recognition (CVPR 2014)',
    url: 'https://openaccess.thecvf.com/content_cvpr_2014/html/Taigman_DeepFace_Closing_the_2014_CVPR_paper.html',
    published: '2014-06',
    accessed: '2026-12-04',
  },
  {
    id: 'nist-ir-8238-2018',
    title: 'Ongoing Face Recognition Vendor Test (FRVT) Part 2: Identification (NISTIR 8238)',
    publisher: 'National Institute of Standards and Technology (NIST)',
    url: 'https://nvlpubs.nist.gov/nistpubs/ir/2018/NIST.IR.8238.pdf',
    published: '2018-11',
    accessed: '2026-12-04',
  },
  {
    id: 'apple-iphone-x-2017',
    title: 'The future is here: iPhone X',
    publisher: 'Apple Newsroom',
    url: 'https://www.apple.com/newsroom/2017/09/the-future-is-here-iphone-x/',
    published: '2017-09-12',
    accessed: '2026-12-04',
  },
  {
    id: 'nist-ir-8280-2019',
    title: 'Face Recognition Vendor Test (FRVT) Part 3: Demographic Effects (NISTIR 8280)',
    publisher: 'National Institute of Standards and Technology (NIST)',
    url: 'https://doi.org/10.6028/NIST.IR.8280',
    published: '2019-12',
    accessed: '2026-12-04',
  },
  {
    id: 'eu-ai-act-2024',
    title: 'Regulation (EU) 2024/1689 laying down harmonised rules on artificial intelligence (Artificial Intelligence Act)',
    publisher: 'Official Journal of the European Union',
    url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
    published: '2024-07-12',
    accessed: '2026-12-04',
  },

  // T4 — Autonomous machines
  {
    id: 'waymo-driverless-phoenix-2020',
    title: 'Waymo is opening its fully driverless service to the general public in Phoenix',
    publisher: 'Waymo',
    url: 'https://waymo.com/blog/2020/10/waymo-is-opening-its-fully-driverless-service-in-phoenix/',
    published: '2020-10-08',
    accessed: '2026-12-04',
  },
  {
    id: 'ifr-world-robotics-2025',
    title: 'World Robotics 2025 – Industrial Robots: Global robot demand in factories doubles over 10 years',
    publisher: 'International Federation of Robotics (IFR)',
    url: 'https://ifr.org/ifr-press-releases/news/global-robot-demand-in-factories-doubles-over-10-years',
    published: '2025-09-25',
    accessed: '2026-12-04',
  },
  {
    id: 'oecd-employment-outlook-2023',
    title: 'OECD Employment Outlook 2023: Artificial Intelligence and the Labour Market (press release)',
    publisher: 'OECD',
    url: 'https://www.oecd.org/en/about/news/press-releases/2023/07/oecd-job-markets-remain-tight-though-inflation-is-hitting-real-wages.html',
    published: '2023-07-11',
    accessed: '2026-12-04',
  },
  {
    id: 'jep-automation-new-tasks-2019',
    title: 'Automation and New Tasks: How Technology Displaces and Reinstates Labor',
    publisher: 'Journal of Economic Perspectives 33(2), 3–30',
    url: 'https://doi.org/10.1257/jep.33.2.3',
    published: '2019',
    accessed: '2026-12-04',
  },
];
