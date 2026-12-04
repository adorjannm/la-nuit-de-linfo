/**
 * Gallery 04, Technology: "The Innovation Engine" (D6).
 *
 * Four decision-relevant exhibits, T1–T4, in the shared 24-exhibit format. Each one shows a
 * historical achievement (2006–2025), the situation in 2026, what humanity gains, what it costs
 * and which other galleries are affected. No future outcomes, weights, scores or decision
 * controls belong here: the impact matrix is owned centrally (src/domain/impact-model.ts).
 *
 * Every figure below appears in the source listed for it (src/content/sources/technology.ts).
 */

// TODO(integration): import these types from '@/domain/exhibits' once
// feat/d1-v2-exhibit-foundation lands, then delete this local copy.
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
  /** Inside 2006–2025, e.g. '2012–2025'. */
  period: string;
  /** One or two sentences for the plaque and the room's text alternative. */
  summary: string;
  /** The historical achievement, 2006–2025. */
  past: string;
  /** Capabilities and implications in 2026. */
  present: string;
  /** At least one. */
  positiveEffects: ExhibitEffect[];
  /** At least one, on another gallery. */
  negativeEffects: ExhibitEffect[];
  /** Why a reasonable visitor might retain or deprioritise it. Neutral. */
  compromise: string;
  sourceIds: string[];
  assetIds: string[];
  /** `published` = every text field filled and at least one source. */
  status: 'outline' | 'published';
}

export const technologyExhibits: readonly MuseumExhibit[] = [
  {
    id: 'T1',
    galleryId: 'technology',
    era: 'present',
    title: 'AI data centres',
    period: '2012–2025',
    summary:
      'Halls of specialised processors that train and run today’s artificial intelligence. They give people powerful new tools, and they draw on electricity, water and materials on an industrial scale.',
    past:
      'In 2012 a deep neural network trained on graphics processors classified the ImageNet photo collection far better than earlier methods, and deep learning took off. In March 2016 DeepMind’s AlphaGo, which combined deep neural networks with tree search, beat the Go champion Lee Sedol 4–1. In November 2022 OpenAI released ChatGPT as a free research preview, and generative AI moved from research labs into everyday use.',
    present:
      'Every AI answer is computed in a physical building: racks of specialised processors, power connections and cooling systems that carry the heat away. The International Energy Agency estimates that data centres used about 415 TWh of electricity in 2024, around 1.5% of the world’s consumption; US data centres alone used about 176 TWh in 2023, 4.4% of US electricity. Cooling takes about 7% of a data centre’s electricity in efficient hyperscale sites and over 30% in less efficient ones. Google reported in 2025 that its median Gemini text prompt used about 0.24 Wh of energy and 0.26 mL of water: a figure it measured itself, for text only.',
    positiveEffects: [
      {
        galleryId: 'technology',
        kind: 'direct',
        text: 'Far more computing capability: translation, coding help, image analysis and conversational assistants that extend what people can do.',
      },
      {
        galleryId: 'health',
        kind: 'conditional',
        text: 'AI-assisted research, such as AlphaFold2’s protein-structure predictions recognised by the 2024 Nobel Prize in Chemistry, can speed up medical science when results are validated and shared.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'planet',
        kind: 'direct',
        text: 'Rising electricity demand, water for cooling and for power generation, and materials and land for buildings, chips and grid connections. How large the footprint is depends on the energy source, the efficiency of the hardware and the cooling design.',
      },
    ],
    compromise:
      'Keeping this path means more capable tools for research and daily life, built on infrastructure whose environmental cost depends on how it is powered and cooled. Deprioritising it would ease pressure on energy and water, and slow the growth of AI capabilities.',
    sourceIds: [
      'neurips-alexnet-2012',
      'nature-alphago-2016',
      'sciencenews-alphago-lee-sedol-2016',
      'openai-chatgpt-2022',
      'iea-energy-and-ai-demand-2025',
      'lbnl-us-data-centers-2024',
      'google-ai-inference-footprint-2025',
      'nobel-chemistry-2024',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'T2',
    galleryId: 'technology',
    era: 'past',
    title: 'Smartphones',
    period: '2007–2025',
    summary:
      'A computer, camera, map and bank that fits in a pocket. Smartphones connected billions of people, and for some users they also crowd out sleep and movement.',
    past:
      'On 9 January 2007 Apple introduced the iPhone: a phone, a widescreen iPod and an internet communicator in one device, controlled with the fingers on a large multi-touch screen and carrying Google Maps. Touchscreen smartphones spread across the industry, and personal computing moved from the desk into the pocket.',
    present:
      'The smartphone is how many people go online. The GSMA’s 2025 report counts 4.7 billion people, 58% of the world’s population, using mobile internet on their own device. Phones carry messaging, navigation, public services and payments, and the World Bank’s Global Findex 2025 finds mobile money accounts driving much of the growth in account ownership in low- and middle-income economies. A systematic review in JAMA Pediatrics linked bedtime use of portable media devices to shorter and poorer sleep in children: an association, not proof of cause.',
    positiveEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Access to information, communication and services from almost anywhere: maps, banking, public services and contact with family and community, including for people far from a bank branch or a library.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'health',
        kind: 'conditional',
        text: 'For some users, problematic patterns of use: late-night screen time linked to shorter, poorer sleep, and long sedentary hours of the kind WHO guidance advises children and adolescents to limit. These risks depend on how, when and how much phones are used, not on every use.',
      },
    ],
    compromise:
      'Keeping this path sustains mobile connectivity and the services built on it. Deprioritising it could favour healthier digital habits, at the cost of fewer opportunities for mobile connection and accessible digital services.',
    sourceIds: [
      'apple-iphone-2007',
      'gsma-somic-2025',
      'worldbank-findex-2025',
      'jama-pediatrics-media-sleep-2016',
      'who-physical-activity-guidelines-2020',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'T3',
    galleryId: 'technology',
    era: 'past',
    title: 'Facial recognition',
    period: '2014–2025',
    summary:
      'Computer vision that recognises a person from the geometry of their face. It unlocks phones and speeds up identity checks, and it can also watch crowds, with error rates that are not equal for everyone.',
    past:
      'In 2014 DeepFace, from Facebook researchers, reached 97.35% accuracy on a standard face-verification benchmark, closely approaching human performance. Deep convolutional networks spread through the industry, and NIST’s 2018 evaluation found the best algorithms much more accurate at searching large photo databases than in 2014. In 2017 Face ID brought face authentication to a mass-market phone, processing face data on the device itself.',
    present:
      'Face recognition unlocks phones, verifies identities and is used by some police and border authorities. NIST’s 2019 study of 189 algorithms found that, for many of them, false-positive rates differed between demographic groups by factors of 10 to more than 100. The EU AI Act bans building face databases by untargeted scraping of the internet or CCTV footage, and allows real-time remote biometric identification in public spaces for law enforcement only in narrow, authorised cases.',
    positiveEffects: [
      {
        galleryId: 'technology',
        kind: 'direct',
        text: 'Convenient authentication without passwords, and selected identification and security uses, such as checking a traveller against their own document or searching for a missing person.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'society',
        kind: 'direct',
        text: 'Loss of privacy, the risk of mass surveillance in public spaces, and wrongful matches that NIST found fall more often on some demographic groups than on others.',
      },
    ],
    compromise:
      'Keeping this path preserves convenient authentication and some security tools. Deprioritising it would better protect privacy and personal freedom, with fewer biometric and automated security applications.',
    sourceIds: [
      'cvpr-deepface-2014',
      'nist-ir-8238-2018',
      'apple-iphone-x-2017',
      'nist-ir-8280-2019',
      'eu-ai-act-2024',
    ],
    assetIds: [],
    status: 'published',
  },
  {
    id: 'T4',
    galleryId: 'technology',
    era: 'past',
    title: 'Autonomous machines',
    period: '2014–2025',
    summary:
      'Machines that sense their surroundings and act without a person at the controls, from factory robot arms to driverless taxis. They take on dangerous, repetitive work, and they change which jobs people do.',
    past:
      'Industrial robots spread through factories: the International Federation of Robotics reports that demand doubled over ten years, with 542,000 robots installed in 2024. On 8 October 2020 Waymo began opening its fully driverless ride-hailing service in Phoenix to the general public, with no safety driver on board.',
    present:
      'About 4.66 million industrial robots were at work in factories worldwide in 2024, and fully driverless ride services carry passengers on public roads. Lidar, radar and cameras let these machines build a live picture of their surroundings. The OECD estimated in 2023 that occupations at the highest risk of automation account for about 27% of employment in its member countries. Economists Daron Acemoglu and Pascual Restrepo show that automation displaces workers from some tasks while new tasks can reinstate demand for labour.',
    positiveEffects: [
      {
        galleryId: 'technology',
        kind: 'direct',
        text: 'Automation of dangerous and repetitive tasks, more consistent production and higher operational efficiency.',
      },
      {
        galleryId: 'society',
        kind: 'conditional',
        text: 'Potential mobility for people who cannot drive, such as some older or disabled people, where services are accessible and affordable.',
      },
    ],
    negativeEffects: [
      {
        galleryId: 'society',
        kind: 'conditional',
        text: 'Job displacement and retraining challenges when automation advances faster than workers, training and social protection can adapt. Automation has also created new tasks and jobs, so displacement need not mean permanent unemployment.',
      },
    ],
    compromise:
      'Keeping this path supports productivity and safer work. Deprioritising it could reduce employment disruption, at the cost of slower automation and fewer technological productivity gains.',
    sourceIds: [
      'ifr-world-robotics-2025',
      'waymo-driverless-phoenix-2020',
      'oecd-employment-outlook-2023',
      'jep-automation-new-tasks-2019',
    ],
    assetIds: [],
    status: 'published',
  },
];

/** The room's closing words, inscribed above the entrance and repeated in the room introduction. */
export const technologyReflection =
  'Technology extends what humanity can do. Its value depends not only on its power, but on how responsibly we develop and use it.';
