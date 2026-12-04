/**
 * Gallery 03 — Health: "From Discovery to Bedside". The four decision-relevant exhibits H1–H4,
 * the Research Pipeline installation that connects them, and the room's opening and closing text.
 *
 * Plain data, server-safe. Every fact here is backed by a source in `../sources/health.ts`; the
 * comment above each source lists what it supports. Text describes past and present only, in
 * words: no weights, scores, outcome bands, recommendations or 2046 consequences.
 */

// TODO(integration): import these types from '@/domain/exhibits' once the V2 exhibit foundation
// (d1-v2-exhibit-foundation, "MUSEUM 2046 project direction") merges, and delete this local mirror.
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
  /** Each gallery has three past (2006–2025) exhibits and one present (2026) exhibit. */
  era: 'past' | 'present';
  title: string;
  /** Inside 2006–2025. */
  period: string;
  /** One or two sentences for the plaque. */
  summary: string;
  /** The historical achievement, 2006–2025. */
  past: string;
  /** Capabilities and implications in 2026. */
  present: string;
  positiveEffects: ExhibitEffect[];
  /** At least one on another gallery. */
  negativeEffects: ExhibitEffect[];
  /** Why a reasonable visitor might keep or deprioritize it; neutral. */
  compromise: string;
  sourceIds: string[];
  assetIds: string[];
  status: 'outline' | 'published';
}

export const healthExhibits: readonly MuseumExhibit[] = [
  {
    id: 'H1',
    galleryId: 'health',
    era: 'past',
    title: 'Routine Livestock Antibiotics',
    period: '2006–2025',
    summary:
      'Antibiotics treat sick farm animals. Given routinely to healthy herds, they also supported intensive production, and added to the pressure that breeds resistant bacteria.',
    past:
      'Antibiotics have long protected the health of farm animals, and some were also added routinely to feed to help animals grow. On 1 January 2006 the European Union’s ban on antibiotics as growth promoters in animal feed took effect. In the United States, FDA Guidance #213 ended growth-promotion uses of medically important antimicrobials and brought their use in feed and water under veterinary oversight. Over these years, resistance on farms and in hospitals came to be seen as one shared problem, the “One Health” view.',
    present:
      'Since 28 January 2022, EU rules ban the preventive use of antimicrobials in groups of animals, restrict their use for metaphylaxis and ban their use to promote growth. In 2024, world leaders at the UN General Assembly committed to meaningfully reduce the quantity of antimicrobials used in agri-food systems by 2030. The distinction that matters: treating a sick animal on a veterinarian’s prescription is necessary care, and stays. What is in question is routine, non-essential use in healthy animals.',
    positiveEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Routine use has supported certain intensive, lower-cost models of animal production.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'health',
        kind: 'direct',
        text: 'Inappropriate or excessive use contributes to antimicrobial resistance, which can make infections in people and animals harder to treat.',
      },
      {
        galleryId: 'planet',
        kind: 'conditional',
        text: 'Antimicrobials that reach soil and water can add to the development and spread of resistance in the environment.',
      },
    ],
    compromise:
      'Necessary veterinary treatment is not in question. The trade-off concerns routine, non-essential use: established production models and food costs on one side, resistance pressure shared by people, animals and the environment on the other.',
    sourceIds: [
      'health-ec-vet-medicines-faq',
      'health-fda-antimicrobial-policies-animals',
      'health-who-amr-fact-sheet',
      'health-unga-amr-declaration-2024',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'H2',
    galleryId: 'health',
    era: 'past',
    title: 'Animal-Based Medical Research',
    period: '2010–2025',
    summary:
      'Studies in animals helped explain diseases and check new medicines before human trials. They also cause animal suffering, and alternatives such as organoids cannot yet answer every question.',
    past:
      'Between 2006 and 2025, studies in animals helped researchers investigate how diseases work and check whether candidate medicines could cause serious harm before the first human trials. In 2010 the EU adopted Directive 2010/63/EU, which built animal research on the “Three Rs”: replace animals wherever possible, reduce their number, and refine procedures to lessen suffering.',
    present:
      'Alternatives are advancing. In 2025 the US FDA announced plans to reduce, refine or potentially replace animal testing for monoclonal antibodies and other drugs, using human-relevant methods such as computer models, organoids and lab-grown human organ models. Europe’s medicines agency promotes the same Three Rs. Yet replacement is still a goal, not a finished state: EU law sets full replacement as its final aim and applies the Three Rs where animals are still needed, and each new method must be validated to show what it can and cannot predict.',
    positiveEffects: [
      {
        galleryId: 'health',
        kind: 'direct',
        text: 'Supports investigation of biological mechanisms and helps evaluate certain treatments before human trials.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Causes animal suffering and raises ethical concerns that many people weigh heavily.',
      },
    ],
    compromise:
      'This is a scientific and ethical compromise, not a contest between good and evil. Less animal research means less animal suffering; where no suitable alternative exists yet, some medical research could take longer.',
    sourceIds: [
      'health-ec-animals-in-science',
      'health-ema-ethical-animal-use',
      'health-fda-animal-testing-roadmap-2025',
      'health-fda-step-2-preclinical',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'H3',
    galleryId: 'health',
    era: 'past',
    title: 'Health Wearables',
    period: '2018–2025',
    summary:
      'Watches and chest straps now count steps, follow heart rate and sleep, and can flag some heart rhythm problems. They also gather some of the most personal data a person has.',
    past:
      'Step counters became wrist computers. By 2019 roughly one in five US adults regularly wore a smartwatch or fitness tracker. In September 2018 the FDA authorised an over-the-counter ECG app for a smartwatch as a medical device, together with an irregular-rhythm notification feature. The Apple Heart Study then followed more than 400,000 people: 0.52% received an irregular-pulse notification, and when checked against a simultaneous ECG patch, 84% of those notifications matched atrial fibrillation.',
    present:
      'Wearables measure heart rate, activity and sleep, and some send health alerts. Most of these features are consumer wellness tools: US policy treats low-risk products meant only to encourage a healthy lifestyle differently from medical devices, while specific features, such as an ECG app, are authorised as medical devices. Measurements have limits: in one study, optical heart-rate error during activity was on average 30% higher than at rest. In the EU, data concerning health is a special category under the GDPR, prohibited from processing unless an exception, such as explicit consent, applies.',
    positiveEffects: [
      {
        galleryId: 'health',
        kind: 'direct',
        text: 'Greater awareness of physical activity and health, and potential early identification of certain abnormalities, such as irregular heart rhythms.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Continuous collection of sensitive personal information about bodies, habits and locations of daily life.',
      },
      {
        galleryId: 'society',
        kind: 'conditional',
        text: 'Health data can be misused or exposed once it is shared, sold or breached.',
      },
    ],
    compromise:
      'A wellness reading is not a diagnosis, and a clinically validated feature is not the same as a step count. The trade-off is continuous monitoring and early warnings against how much intimate data leaves the body, and who may use it.',
    sourceIds: [
      'health-pew-wearables-2020',
      'health-fda-denovo-ecg-app-2018',
      'health-stanford-apple-heart-study-2019',
      'health-fda-general-wellness-2026',
      'health-bent-2020-optical-hr',
      'health-gdpr-2016',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'H4',
    galleryId: 'health',
    era: 'present',
    title: 'Genetic and Cellular Therapies',
    period: '2012–2025',
    summary:
      'Gene editing and engineered immune cells opened new treatments for some cancers and inherited disorders. In 2026 they are made one patient at a time, at very high cost.',
    past:
      'In 2012 Jinek, Doudna, Charpentier and colleagues showed that the Cas9 enzyme, guided by RNA, could be programmed to cut chosen DNA: CRISPR-Cas9. In 2017 the FDA approved Kymriah, a CAR-T therapy made from each patient’s own genetically modified T cells, for young patients with acute lymphoblastic leukaemia that had resisted treatment or returned. In November 2023 the UK authorised Casgevy, the first licensed medicine to use CRISPR, for sickle cell disease and transfusion-dependent β-thalassaemia; the FDA approved it in December.',
    present:
      'These therapies are personal and complex. For Casgevy, a patient’s own blood stem cells are collected, edited in specialised facilities and given back, after high-dose chemotherapy to make room for them. In the United States, the high cost of these treatments makes it difficult for state Medicaid programmes to pay for them, so the federal government negotiates outcomes-based agreements with manufacturers to widen access, starting with sickle cell disease. Therapies are becoming individual: in 2025 an infant with a rare inherited metabolic disease received a CRISPR base-editing treatment designed and made for that one child, and in February 2026 the FDA proposed a framework for developing such individualised therapies when randomised trials are not feasible.',
    positiveEffects: [
      {
        galleryId: 'health',
        kind: 'direct',
        text: 'New treatment options for certain cancers and inherited conditions, potentially transformative for eligible patients.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'society',
        kind: 'resource',
        text: 'High development, manufacturing and treatment costs draw on limited health budgets.',
      },
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Access is unequal: price, eligibility and the need for specialised centres leave many patients without these options.',
      },
    ],
    compromise:
      'Advanced therapies can change individual lives, at a high price per patient. Slowing them would not by itself make healthcare fairer; it would change where limited research money, skills and facilities go.',
    sourceIds: [
      'health-jinek-2012-cas9',
      'health-fda-kymriah',
      'health-mhra-casgevy-2023',
      'health-fda-casgevy-2023',
      'health-cms-cgt-access-model',
      'health-chop-personalized-crispr-2025',
      'health-fda-individualized-therapies-2026',
    ],
    assetIds: [],
    status: 'published',
  },
];

/** Stages of the Research Pipeline, the room's central installation. Not an exhibit. */
export const PIPELINE_STAGE_IDS = ['discovery', 'preclinical', 'clinical', 'regulatory', 'access'] as const;
export type PipelineStageId = (typeof PIPELINE_STAGE_IDS)[number];

export interface PipelineStage {
  id: PipelineStageId;
  title: string;
  text: string;
  /** Exhibits with a moment at this stage, and what that moment was. */
  links: readonly { exhibitId: ExhibitId; note: string }[];
}

/** The Research Pipeline: how a discovery becomes care. A supporting installation, never eliminated. */
export const healthPipeline = {
  /** Room exhibit ID. Not an ExhibitId, so it never counts towards gallery completion. */
  id: 'health-pipeline',
  title: 'The Research Pipeline',
  summary:
    'Discovery → Preclinical research → Clinical trials → Regulatory evaluation → Patient access. A discovery becomes healthcare only after validation, resources and responsible development. Each of the four exhibits meets this pipeline somewhere.',
  stages: [
    {
      id: 'discovery',
      title: 'Discovery',
      text: 'Researchers find a target or a new tool and turn it into a candidate treatment.',
      links: [{ exhibitId: 'H4', note: 'CRISPR-Cas9 was described in 2012.' }],
    },
    {
      id: 'preclinical',
      title: 'Preclinical research',
      text: 'Lab (in vitro) and animal (in vivo) studies check whether a candidate could cause serious harm before anyone takes it.',
      links: [{ exhibitId: 'H2', note: 'Animal studies and their alternatives sit here.' }],
    },
    {
      id: 'clinical',
      title: 'Clinical trials',
      text: 'Trials move from small Phase 1 safety studies to large Phase 3 studies in people.',
      links: [
        { exhibitId: 'H4', note: 'CAR-T and CRISPR therapies were tested in patients before approval.' },
        { exhibitId: 'H3', note: 'The Apple Heart Study tested a watch’s rhythm alerts on over 400,000 people.' },
      ],
    },
    {
      id: 'regulatory',
      title: 'Regulatory evaluation',
      text: 'Agencies weigh the evidence of benefit and risk before a product may be sold, and set the rules for its use.',
      links: [
        { exhibitId: 'H4', note: 'Casgevy was authorised in the UK and the US in 2023.' },
        { exhibitId: 'H3', note: 'An ECG app was authorised as a medical device in 2018.' },
        { exhibitId: 'H1', note: 'EU rules restricted routine antimicrobial use in animals from 2022.' },
      ],
    },
    {
      id: 'access',
      title: 'Patient access',
      text: 'Approval is not availability: price, coverage and specialist care decide who is treated, and safety monitoring continues. In 2023 about 4.6 billion people were not fully covered by essential health services.',
      links: [
        { exhibitId: 'H4', note: 'Outcomes-based agreements try to widen access to costly gene therapies.' },
        { exhibitId: 'H1', note: 'Prevention matters too: antibiotics only work while bacteria stay sensitive to them.' },
      ],
    },
  ] satisfies readonly PipelineStage[],
  sourceIds: [
    'health-fda-drug-development-process',
    'health-fda-step-2-preclinical',
    'health-fda-step-3-clinical',
    'health-who-uhc-fact-sheet-2025',
  ],
} as const;

/** One line in the room header, under its name. */
export const healthRoomIntro =
  'From Discovery to Bedside: four paths that improved human health between 2006 and 2026, each with an ethical or resource cost. The Research Pipeline at the centre shows how a discovery becomes care.';

/** The closing words, inscribed above the exit and offered as the room's last text. */
export const healthReflection =
  'Improving human health requires more than scientific discovery. It requires responsible research, ethical decisions and choices about how limited resources are used.';
