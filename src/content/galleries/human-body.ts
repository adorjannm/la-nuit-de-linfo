import type { Gallery } from '@/domain/types';
import { FUTURE_LABEL } from './planet';

/**
 * The Human Body gallery (D6): gene editing, precision medicine and the future of healthcare.
 * Past and present exhibits state only facts found in the cited sources (see
 * `src/content/sources/human-body.ts`). Future exhibits are clearly labelled speculative
 * scenarios built on those foundations, not predictions.
 *
 * Exhibit ID convention: `<gallery>-past`, `<gallery>-present`, `<gallery>-future-<a|b|c>`.
 * Assets: none registered yet; `assetIds` are filled once licensed images are verified.
 */
export const humanBodyGallery: Gallery = {
  id: 'human-body',
  title: 'The Human Body',
  description:
    'How scientists learned to rewrite the code of life with genetic scissors — and the choices that will decide who benefits from the medicine of tomorrow.',
  curatorIntro:
    'Welcome to The Human Body. In little more than a decade, scientists went from cutting DNA in a test tube to treating patients by editing their genes — and the question now is who will benefit next.',
  theme: {
    accent: '#24716d',
    wall: '#e8f2f0',
    floor: '#8fa8a3',
    text: '#12302d',
    lighting: 'soft',
  },

  past: {
    id: 'human-body-past',
    galleryId: 'human-body',
    period: 'past',
    yearLabel: '2012–2020',
    title: 'CRISPR: The Genetic Scissors',
    summary:
      'In 2012, Emmanuelle Charpentier, Jennifer Doudna and their colleagues showed in the journal Science that CRISPR-Cas9, part of a bacterial defence system against viruses, could be turned into programmable genetic scissors. A guide RNA leads the Cas9 protein to a chosen site, where it cuts the DNA so that the genetic code can be rewritten. Use of the tool spread rapidly through laboratories worldwide, and in 2020 Charpentier and Doudna were awarded the Nobel Prize in Chemistry for developing a method for genome editing.',
    detail:
      'Charpentier had found a previously unknown molecule, tracrRNA, in the bacterium Streptococcus pyogenes; together with Doudna, she recreated the bacterium’s scissors in a test tube. Their 2012 paper presented genome editing as a potential application. By 2020, the Royal Swedish Academy of Sciences reported, the scissors were contributing to new cancer immunotherapies, clinical trials were testing them against sickle cell anaemia and beta-thalassaemia, and plant researchers were using them to develop drought-tolerant crops. In medicine, the Academy noted, genome editing was used to treat only specific body tissues, because editing sex cells or embryos in ways that would make the changes inheritable was prohibited, and it warned that the scissors would raise new ethical questions.',
    whyItMatters:
      'Changing a gene, once slow and sometimes impossible work, became possible in a matter of weeks. For families living with inherited diseases, it raised the hope of one day treating them at their source.',
    connections:
      'The genetic scissors of 2012 became the first licensed CRISPR medicine in 2023 — see the present-day exhibit on precision medicine.',
    sourceIds: ['jinek-2012-science-cas9', 'kva-nobel-chemistry-2020-poster'],
    assetIds: [],
  },

  present: {
    id: 'human-body-present',
    galleryId: 'human-body',
    period: 'present',
    yearLabel: '2026',
    title: 'Precision Medicine: From Lab to Clinic',
    summary:
      'Gene editing has moved from the laboratory to the hospital. In November 2023, the UK medicines regulator authorised Casgevy, the first licensed medicine to use CRISPR, for people aged 12 and over with sickle cell disease or transfusion-dependent beta-thalassaemia; the US FDA approved it for sickle cell disease the following month. In 2025, doctors in Philadelphia treated a baby with a rare genetic disease using a CRISPR-based therapy designed specifically for him. In February 2026, the FDA proposed a framework to speed up such individualised treatments.',
    detail:
      'In the clinical trials assessed by the UK regulator, 28 of 29 eligible sickle cell patients were free of severe pain crises for at least 12 months after treatment, and 39 of 42 eligible thalassaemia patients did not need a red blood cell transfusion for at least 12 months. Stem cells from the patient’s own bone marrow are edited in a laboratory and then infused back. The team at Children’s Hospital of Philadelphia and Penn Medicine designed and manufactured their base-editing therapy within six months; in 2026 they reported that the boy was walking and talking, while stressing that the treatment is not a cure and that he will be monitored closely. As of December 2026, the FDA framework was still draft guidance. Trial figures are those reported at authorisation in 2023.',
    whyItMatters:
      'For people with some inherited blood disorders, editing their own cells has become an approved treatment. For families facing very rare genetic diseases, a medicine designed for a single child has shown what may become possible.',
    connections:
      'Built on the CRISPR discovery honoured by the 2020 Nobel Prize. Three possible futures branch from here: preventive healthcare, advanced therapies, or universal healthcare access.',
    sourceIds: [
      'mhra-casgevy-2023',
      'fda-casgevy-lyfgenia-2023',
      'chop-personalized-crispr-kj-2025',
      'chop-kj-one-year-2026',
      'fda-plausible-mechanism-framework-2026',
    ],
    assetIds: [],
  },

  future: {
    a: {
      strategyId: 'a',
      exhibit: {
        id: 'human-body-future-a',
        galleryId: 'human-body',
        period: 'future',
        yearLabel: '2046',
        title: 'The Age of Prevention',
        summary: `${FUTURE_LABEL}. Health systems put as much effort into keeping people well as into treating them when they fall ill. Streets are designed for walking and cleaner air, healthy food is the easy choice, and regular check-ups find heart disease, diabetes and cancers early.`,
        detail:
          'According to the WHO, noncommunicable diseases such as cardiovascular diseases, cancers, chronic respiratory diseases and diabetes killed at least 43 million people in 2021, equivalent to 75% of deaths not related to the pandemic, and 18 million of them died before the age of 70. The WHO lists tobacco use, unhealthy diets, physical inactivity, harmful use of alcohol and air pollution as factors that raise the risk of dying from these diseases, and notes that low-cost solutions exist to reduce the common modifiable risk factors. This exhibit imagines those risks being reduced across whole populations.',
        whyItMatters:
          'For ordinary people, prevention could mean more years lived in good health and fewer sudden emergencies for families.',
        connections:
          'Shifts the focus of the present-day exhibit from treating illness to avoiding it; fewer people falling ill would leave more resources for every other pathway.',
        sourceIds: ['who-ncd-fact-sheet-2025'],
        assetIds: [],
      },
      foundations:
        'WHO estimates that noncommunicable diseases killed at least 43 million people in 2021; risk factors such as tobacco use, unhealthy diets, physical inactivity, harmful use of alcohol and air pollution raise the risk of dying from them, and the WHO notes that low-cost solutions exist to reduce the common modifiable risk factors.',
      enablingConditions:
        'Tobacco and alcohol policies, affordable healthy food, cities built for walking, cycling and clean air, and screening programmes delivered through primary care.',
      remainingChallenge:
        'Prevention can take years or decades to pay off and its successes are easy to overlook, so funding and attention are hard to sustain; people who are already ill still need good treatment.',
      byInvestment: {
        none: 'This pathway was not prioritised. Prevention continues where it already exists, but most effort and money still go to treating diseases after they appear.',
        limited: 'Screening campaigns and anti-smoking rules expand, but unhealthy food and polluted air remain common in many cities.',
        moderate: 'Prevention becomes a routine part of primary care, and regular check-ups catch many chronic diseases before they become emergencies.',
        high: 'Healthy environments and early detection become the backbone of every health system, and far fewer people die young from noncommunicable diseases.',
      },
      letterFragment:
        'You chose to keep people well before they fall ill. In our time, a check-up is a habit rather than an emergency, and clean air and good food are part of everyday medicine.',
    },
    b: {
      strategyId: 'b',
      exhibit: {
        id: 'human-body-future-b',
        galleryId: 'human-body',
        period: 'future',
        yearLabel: '2046',
        title: 'Medicine Made to Measure',
        summary: `${FUTURE_LABEL}. Gene editing, cell therapies and RNA medicines are designed for small groups of patients, and sometimes for a single person. Specialist hospitals run their own laboratories, where a treatment for a rare genetic disease can be designed, checked and produced in weeks.`,
        detail:
          'This exhibit extends milestones already reached: the first licensed CRISPR medicine in 2023, a base-editing therapy, designed and manufactured within six months, given to one baby in 2025, and a 2026 FDA draft framework under which versions of a gene-editing therapy that target different mutations in the same gene could be reviewed in a single application. The objects on display are illustrations, not forecasts.',
        whyItMatters:
          'For families affected by inherited or rare diseases, a precise genetic diagnosis could lead directly to a treatment.',
        connections:
          'Extends the genetic scissors of the past exhibit and the first gene-editing medicines of the present day.',
        sourceIds: [
          'mhra-casgevy-2023',
          'fda-casgevy-lyfgenia-2023',
          'chop-personalized-crispr-kj-2025',
          'fda-plausible-mechanism-framework-2026',
        ],
        assetIds: [],
      },
      foundations:
        'Casgevy, the first licensed CRISPR medicine, was authorised in the UK and approved in the US in 2023 (MHRA, FDA); in 2025 a baby in Philadelphia received a personalised base-editing therapy that a CHOP and Penn Medicine team had designed and manufactured within six months (CHOP); and in 2026 the FDA proposed a framework for individualised therapies for ultra-rare diseases.',
      enablingConditions:
        'Faster and cheaper manufacturing, regulatory pathways for very small groups of patients, long-term follow-up of everyone treated, and payment models that health systems can afford.',
      remainingChallenge:
        'Bespoke treatments are complex to make and their long-term effects take years to understand; without care, they could widen the gap between patients who can reach specialist centres and those who cannot.',
      byInvestment: {
        none: 'This pathway was not prioritised. Gene and cell therapies still advance, but slowly, and treatments designed for a single patient remain rare experiments.',
        limited: 'More gene therapies are approved for inherited blood disorders, but bespoke treatments are offered in only a handful of hospitals.',
        moderate: 'Shared approval frameworks let one gene-editing design be adapted to many related mutations, and specialist centres in several countries offer it.',
        high: 'Personalised therapies become routine in many hospitals; a child diagnosed with a rare genetic disease can receive a treatment designed for them within weeks.',
      },
      letterFragment:
        'You chose to push medicine to its frontier. In our time, a child born with a rare genetic disease can receive a treatment written for their own DNA.',
    },
    c: {
      strategyId: 'c',
      exhibit: {
        id: 'human-body-future-c',
        galleryId: 'human-body',
        period: 'future',
        yearLabel: '2046',
        title: 'Healthcare for Everyone',
        summary: `${FUTURE_LABEL}. Everyone, in every country, can see a trained health worker close to home and receive essential care without falling into debt. Community clinics, remote consultations and reliable supplies of medicines reach villages and city outskirts alike, and health workers are trained and paid well enough to stay where they are needed.`,
        detail:
          'According to the WHO, access to essential health services has improved since 2000, but progress has slowed since 2015: about 4.6 billion people were still not fully covered in 2023, and 2.1 billion faced financial hardship in 2022, including 1.6 billion living in poverty or pushed deeper into it by out-of-pocket health costs. The WHO also projects a shortfall of 11 million health workers by 2030, mostly in low- and lower-middle-income countries. Figures come from different years. This exhibit imagines those gaps being closed.',
        whyItMatters:
          'For ordinary people, universal access could mean seeing a health worker when needed without being pushed into poverty by the bill.',
        connections:
          'Brings the advances of the past and present exhibits within everyone’s reach; builds the primary care that prevention also depends on.',
        sourceIds: ['who-uhc-fact-sheet-2025', 'who-health-workforce-topic'],
        assetIds: [],
      },
      foundations:
        'WHO monitoring shows that the UHC service coverage index rose from 54 to 71 between 2000 and 2023, yet about 4.6 billion people were still not fully covered by essential health services; the WHO also projects a shortfall of 11 million health workers by 2030.',
      enablingConditions:
        'Publicly funded, prepaid coverage in place of out-of-pocket payments, training and fair pay for health workers, strong primary care, and reliable supplies of essential medicines.',
      remainingChallenge:
        'Training enough health workers takes many years, and the projected shortage is concentrated in low- and lower-middle-income countries.',
      byInvestment: {
        none: 'This pathway was not prioritised. Coverage keeps improving slowly, but many people still pay for care out of their own pockets or go without it.',
        limited: 'More countries offer free primary care, but rural clinics still lack staff and medicines.',
        moderate: 'Most people can reach a primary care clinic, and out-of-pocket costs fall in many countries.',
        high: 'Essential health services are within reach of almost everyone, and hardly anyone is pushed into poverty by the cost of care.',
      },
      letterFragment:
        'You chose to bring care within everyone’s reach. In our time, a trained health worker is never far away, and no family has to choose between paying for medicine and paying for food.',
    },
  },

  dilemma: {
    prompt: 'Where should healthcare focus?',
    options: [
      {
        id: 'a',
        label: 'Preventive healthcare',
        description: 'Invest in healthy environments, screening and early detection so that fewer people fall seriously ill.',
        benefit: 'Targets the noncommunicable diseases behind most non-pandemic deaths, often with low-cost measures.',
        tradeoff: 'Many results take years to show, and people who are already ill still need treatment.',
      },
      {
        id: 'b',
        label: 'Advanced therapies',
        description: 'Develop gene editing, cell therapies and other precision treatments, some designed for a single patient.',
        benefit: 'Could transform the outlook for people with inherited and rare genetic diseases.',
        tradeoff: 'Treatments are complex to make and deliver, so at first they may reach few patients.',
      },
      {
        id: 'c',
        label: 'Universal healthcare access',
        description: 'Make sure everyone can use essential health services without financial hardship.',
        benefit: 'Reaches the billions of people the WHO counts as not fully covered by essential health services.',
        tradeoff: 'Needs sustained public funding and millions more trained health workers.',
      },
    ],
  },
};
