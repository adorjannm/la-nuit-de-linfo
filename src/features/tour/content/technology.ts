import type { TopicContent } from '../contracts';

export const technology: TopicContent = {
  id: 'technology',
  name: 'Technology',
  motto: 'What we create',
  intro:
    'Four tools that changed how we ask, find and make. Some are in your pocket already, and none came without a cost.',
  dilemma: 'One of these four never happened. Which one does history lose?',
  items: [
    {
      id: 'technology-smartphone',
      topic: 'technology',
      slot: 0,
      era: 'past',
      year: 2007,
      yearLabel: '2007',
      title: 'The smartphone',
      tagline: 'A computer, a camera and a map that fits in a pocket.',
      story:
        'On 9 January 2007 Steve Jobs unveiled the iPhone in San Francisco, and it went on sale on 29 June. In July 2008 the App Store opened, and in October 2008 the first Android phone followed. Within years, a phone with a touchscreen and an internet connection became the way most people reached a map, a bank, a camera and each other. The cost is real: attention scattered by notifications, work that follows people home, and a growing pile of electronic waste.',
      facts: [
        { label: 'iPhone unveiled', value: '9 January 2007' },
        { label: 'App Store opens', value: 'July 2008' },
        { label: 'First Android phone on sale', value: 'October 2008' },
      ],
      sourceNote: 'Apple press releases, January 2007 and July 2008; T-Mobile, HTC and Google announcement, September 2008',
      ifErased:
        'Without it, the pocket computer arrives later and thinner, and a calmer life costs us the tools many now rely on.',
      art: {
        alt: 'A slim black slab standing on its edge, its glass face lit from within with a grid of small glowing squares, a thin halo of notification dots circling it.',
      },
      ripple: { technology: -24, society: -14, culture: -8, sports: -5, health: 4 },
      rippleNotes: {
        technology:
          'Without the smartphone, mobile apps, mobile cameras and mobile internet arrive much later and in thinner form.',
        society: 'Without the smartphone, banking, messaging and public services reach far fewer people in far fewer places.',
        culture: 'Without the smartphone, photos, music, video and live culture lose their most common way of being shared.',
        sports:
          'Without the smartphone, fans, athletes and clubs lose the tool that put training and live scores in every hand.',
        health:
          'Without the smartphone, people spend fewer hours on screens, sleep somewhat better and carry less constant worry.',
      },
    },
    {
      id: 'technology-deep-learning',
      topic: 'technology',
      slot: 1,
      era: 'past',
      year: 2012,
      yearLabel: '2012',
      title: 'The deep-learning breakthrough',
      tagline: 'A neural network that learned to see, and began a decade of AI.',
      story:
        'In autumn 2012 a neural network called AlexNet, built by Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton, won the ImageNet image-recognition challenge by a wide margin. It was trained on two graphics cards, and its top-five error rate of 15.3 per cent compared with 26.2 per cent for the runner-up. The result convinced researchers and companies that large networks trained on large data could outperform hand-written methods, and the field moved quickly.',
      facts: [
        { label: 'ImageNet challenge result announced', value: 'Autumn 2012' },
        { label: 'AlexNet top-five error', value: '15.3 %' },
        { label: 'Runner-up top-five error', value: '26.2 %' },
      ],
      sourceNote:
        'Krizhevsky, Sutskever and Hinton, NeurIPS 2012; ImageNet Large Scale Visual Recognition Challenge 2012 results',
      ifErased: 'Without it, machines learn to see and read years later, and every field that relies on them waits.',
      art: {
        alt: 'Layers of translucent glass sheets stacked in a row, each lit by a different grid of dots, with a thin thread of light passing through all of them to a single bright point.',
      },
      ripple: { technology: -20, health: -9, exploration: -7, planet: -4 },
      rippleNotes: {
        technology:
          'Without deep learning, speech, vision and translation tools stay brittle and expensive for another generation.',
        health: 'Without deep learning, medical images are read by hand for longer and early signs of disease are missed.',
        exploration: 'Without deep learning, telescopes and spacecraft bring home more data than astronomers can sort.',
        planet: 'Without deep learning, forecasts and satellite monitoring of forests and fields stay coarser.',
      },
    },
    {
      id: 'technology-alphafold',
      topic: 'technology',
      slot: 2,
      era: 'present',
      year: 2020,
      yearLabel: '2020',
      title: 'AlphaFold',
      tagline: 'A program that predicts the shape of a protein from its sequence.',
      story:
        "In late 2020 DeepMind's AlphaFold system entered the CASP14 competition and predicted the three-dimensional shapes of proteins with accuracy close to laboratory experiments. Finding a protein's structure had taken months or years of work in a laboratory. In July 2021 DeepMind and EMBL-EBI released the predictions openly, and the database later grew to more than 200 million structures. Demis Hassabis and John Jumper received half of the 2024 Nobel Prize in Chemistry for this work.",
      facts: [
        { label: 'CASP14 results announced', value: 'November 2020' },
        { label: 'Open database launched', value: 'July 2021' },
        { label: 'Nobel Prize in Chemistry', value: '2024' },
      ],
      sourceNote:
        'CASP14 assessment, 2020; Jumper et al., Nature, 2021; AlphaFold Protein Structure Database, EMBL-EBI; Nobel Prize press release, 2024',
      ifErased:
        'Without it, the shape of a protein is still a months-long puzzle, and new medicines and enzymes arrive slower.',
      art: {
        alt: 'A ribbon of light folding itself into a knot-like sculpture of helices and sheets, one half still a loose line, the other half a finished glowing form.',
      },
      ripple: { technology: -12, health: -10, planet: -5 },
      rippleNotes: {
        technology:
          'Without AlphaFold, artificial intelligence loses its clearest proof that it can solve a problem scientists had waited decades on.',
        health: 'Without AlphaFold, drug designers wait months or years for each protein structure instead of looking it up.',
        planet: 'Without AlphaFold, work on plastic-eating enzymes and hardier crops moves more slowly.',
      },
    },
    {
      id: 'technology-generative-ai',
      topic: 'technology',
      slot: 3,
      era: 'present',
      year: 2022,
      yearLabel: '2022',
      title: 'Generative AI for everyone',
      tagline: 'Anyone can ask a machine to write, draw or code.',
      story:
        "In 2022 tools that generate text and images moved from research labs to the public. DALL-E 2 appeared in April, Stable Diffusion was released openly on 22 August, and ChatGPT launched on 30 November. People with no training could now draft, translate, illustrate and program by describing what they wanted. The costs are being argued in public: how artists and authors are credited, how convincing fakes spread, and what happens to jobs. The European Union's AI Act entered into force in August 2024.",
      facts: [
        { label: 'Stable Diffusion released openly', value: '22 August 2022' },
        { label: 'ChatGPT launched', value: '30 November 2022' },
        { label: 'EU AI Act enters into force', value: '1 August 2024' },
      ],
      sourceNote:
        'OpenAI and Stability AI announcements, 2022; Official Journal of the European Union, Regulation (EU) 2024/1689',
      ifErased:
        'Without it, creative work keeps its human hands and clear credit, but millions lose a tool they use to learn and make things.',
      art: {
        alt: 'A blank white canvas on an easel, half of it filled by a shimmering landscape drawn in light, a cursor of glowing dots hovering at its edge.',
      },
      ripple: { technology: -16, society: -6, health: -3, culture: 5 },
      rippleNotes: {
        technology:
          'Without generative AI, the new wave of tools for writing, coding and design never reaches ordinary users.',
        society: 'Without generative AI, learners and small businesses lose a cheap assistant for writing and translation.',
        health:
          'Without generative AI, doctors and patients lose a quick helper for summarising records and plain-language explanations.',
        culture:
          'Without generative AI, artists and authors keep clear credit and control over their style, and fewer fakes circulate.',
      },
    },
  ],
  future: {
    headline: 'In 2046 machines are trusted collaborators, and people still decide what they are for.',
    summary:
      'The traveller saw tools that explain themselves, laboratories where models propose and people test, and rules that keep the machines accountable. Despite some terrible events along the way, humanity had found a smart way to build and grow. Fiction, but it grows from the four exhibits in this room.',
    baseline: 78,
    milestones: [
      {
        id: 'technology-2046-pocket-companion',
        title: 'A pocket companion for everyone',
        witnessed:
          'Each person carries a device that translates, explains, banks and navigates for them, and the oldest phone in the market still does most of it.',
        dependsOn: [
          {
            itemId: 'technology-smartphone',
            effect: 'diminished',
            yours:
              'Without the smartphone, the pocket device is a thin version, a phone with a few add-ons rather than a platform for everything.',
          },
          {
            itemId: 'technology-generative-ai',
            effect: 'delayed',
            yours: 'Without generative AI, the companion cannot yet talk or explain, and stays a set of menus.',
          },
          {
            itemId: 'society-mobile-money',
            effect: 'diminished',
            yours: 'Without mobile money, the device pays far fewer people in far fewer places.',
          },
        ],
      },
      {
        id: 'technology-2046-lab-minds',
        title: 'Laboratories that think alongside scientists',
        witnessed:
          'In a research hall, models propose experiments and scientists run them, and a new material or medicine can move from idea to test within weeks.',
        dependsOn: [
          {
            itemId: 'technology-deep-learning',
            effect: 'lost',
            yours:
              'Without deep learning, these models never appear. Laboratories work much as they did in 2012, with computers as calculators.',
          },
          {
            itemId: 'technology-alphafold',
            effect: 'delayed',
            yours:
              'Without AlphaFold, designing proteins stays a slow craft and the first AI-found medicines arrive decades later.',
          },
          {
            itemId: 'health-crispr',
            effect: 'delayed',
            yours: 'Without CRISPR, the lab has fewer tools to turn a design into a living cell.',
          },
        ],
      },
      {
        id: 'technology-2046-plain-language-tools',
        title: 'Tools that speak plain language',
        witnessed:
          'A shopkeeper, a student and a retired engineer each tell their tools what they need in their own words, and the tools answer in kind.',
        dependsOn: [
          {
            itemId: 'technology-generative-ai',
            effect: 'lost',
            yours:
              "Without generative AI, people still learn each tool's menus and commands, and many never get past the first screen.",
          },
          {
            itemId: 'technology-alphafold',
            effect: 'diminished',
            yours: 'Without AlphaFold, the public has less proof that these systems can be trusted with serious science.',
          },
          {
            itemId: 'culture-museums-online',
            effect: 'delayed',
            yours:
              'Without museums online, the tools have far fewer well-labelled collections to learn from and point to.',
          },
        ],
      },
    ],
    verdicts: {
      better: 'Your 2046 builds tools that are more useful and more accountable than the ones the traveller met.',
      same: "Your 2046 looks much like the traveller's: the tools are capable, widely shared and, mostly, answerable.",
      worse: 'Your 2046 falls short in technology: the tools arrive late, thin or in too few hands.',
      collapsed: 'Your 2046 is unrecognisable in technology: the machines that now anchor daily life never took shape.',
    },
  },
};
