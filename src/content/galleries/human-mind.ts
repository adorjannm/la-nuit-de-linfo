import type { Gallery } from '@/domain/types';
import { FUTURE_LABEL } from './planet';

/**
 * The Human Mind gallery (D6): artificial intelligence. Past and present exhibits state only
 * facts found in the cited sources (see `src/content/sources/human-mind.ts`). Future exhibits
 * are clearly labelled speculative scenarios built on those foundations, not predictions.
 *
 * Exhibit ID convention: `<gallery>-past`, `<gallery>-present`, `<gallery>-future-<a|b|c>`.
 * Assets: none registered yet; `assetIds` are filled once licensed images are verified.
 */
export const humanMindGallery: Gallery = {
  id: 'human-mind',
  title: 'The Human Mind',
  description:
    'How humanity taught machines to learn from examples — and the choices that will decide what artificial intelligence becomes, and whom it serves.',
  curatorIntro:
    'Welcome to The Human Mind. This room tells the story of machines that learn from examples instead of following only hand-written rules, and of the choices humanity now faces about what they should become.',
  theme: {
    accent: '#34509a',
    wall: '#e9ecf4',
    floor: '#7f8698',
    text: '#161d30',
    lighting: 'dramatic',
  },

  past: {
    id: 'human-mind-past',
    galleryId: 'human-mind',
    period: 'past',
    yearLabel: '2012–2024',
    title: 'The Deep Learning Revolution',
    summary:
      'In 2012, Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton trained a deep convolutional neural network on more than a million labelled images sorted into 1,000 categories. In the ImageNet competition, their approach almost halved the error rate for object recognition, according to the ACM. Deep learning, in which networks learn from examples rather than hand-written rules, went on to transform computer vision, speech recognition and language processing. Research on neural networks and their use in science was later honoured with the Turing Award and with Nobel Prizes in Physics and Chemistry.',
    detail:
      'The 2012 network had 60 million parameters and 650,000 neurons, and was trained on graphics processors (GPUs). The ACM A.M. Turing Award for 2018, announced in March 2019, went to Yoshua Bengio, Geoffrey Hinton and Yann LeCun for conceptual and engineering breakthroughs that made deep neural networks a critical part of computing. In October 2024, the Nobel Prize in Physics went to John Hopfield and Geoffrey Hinton for foundational discoveries and inventions that made machine learning with artificial neural networks possible. Half of the Nobel Prize in Chemistry went to Demis Hassabis and John Jumper for protein structure prediction with their AI model AlphaFold2, and the other half to David Baker for computational protein design. The ideas behind neural networks are decades older; this exhibit focuses on the years when they began to work at scale.',
    whyItMatters:
      'Deep learning moved from research laboratories into everyday tools that recognise speech, translate text and sort photos, and into science itself, where it helps predict the shapes of proteins.',
    connections:
      'The deep networks of the 2010s are the foundation of today’s generative AI — see the present-day exhibit.',
    sourceIds: [
      'neurips-2012-krizhevsky-imagenet',
      'acm-turing-award-2018',
      'nobel-physics-2024-press-release',
      'nobel-chemistry-2024-press-release',
    ],
    assetIds: [],
  },

  present: {
    id: 'human-mind-present',
    galleryId: 'human-mind',
    period: 'present',
    yearLabel: '2026',
    title: 'Generative AI Goes Mainstream',
    summary:
      'According to the 2026 AI Index from Stanford HAI, generative AI — systems that produce text, images and code on request — has spread faster than the personal computer or the internet did: in US survey data cited by the report, about 53% of people aged 18 to 64 were using it within three years of ChatGPT’s release in 2022. In 2025, 88% of organisations surveyed used AI in at least one business function. Risks are growing too: documented AI incidents rose to 362 in 2025, up from 233 in 2024. In the European Union, the AI Act became applicable on 2 August 2026, with some exceptions.',
    detail:
      'The AI Index also reports that global private investment in AI reached $344.7 billion in 2025, and that adoption varies by country and correlates strongly with GDP per person. The AI Act, which the European Commission describes as the first comprehensive legal framework on AI worldwide, entered into force on 1 August 2024. Bans on certain practices, such as social scoring, have applied since 2 February 2025, and obligations for general-purpose AI models since 2 August 2025. After an amending regulation known as the AI Omnibus entered into force on 27 July 2026, rules for high-risk uses in certain sensitive areas apply from 2 December 2027, and from 2 August 2028 for AI built into regulated products. Figures are the latest published estimates available at the time of writing.',
    whyItMatters:
      'Generative AI is already changing how people study, work and look for information. Whether it is used fairly and safely depends on choices being made now by governments, companies and users.',
    connections:
      'Built on the deep learning breakthroughs of the past exhibit. Three possible futures branch from here: AI-assisted innovation, safe and trustworthy AI, or accessible intelligence.',
    sourceIds: [
      'stanford-ai-index-2026',
      'stanford-ai-index-2026-economy',
      'stanford-hai-ai-index-2026-takeaways',
      'ec-eu-ai-act',
    ],
    assetIds: [],
  },

  future: {
    a: {
      strategyId: 'a',
      exhibit: {
        id: 'human-mind-future-a',
        galleryId: 'human-mind',
        period: 'future',
        yearLabel: '2046',
        title: 'The Augmented Laboratory',
        summary: `${FUTURE_LABEL}. AI systems have become everyday laboratory instruments, as ordinary as microscopes. They propose new proteins, medicines and materials, search the scientific literature and run simulations, while researchers choose the questions and test every promising result.`,
        detail:
          'This exhibit imagines tools like AlphaFold becoming standard across science. AlphaFold2, recognised by the 2024 Nobel Prize in Chemistry, has been used to predict the structure of virtually all of the 200 million proteins researchers have identified, and the open AlphaFold Protein Structure Database offers more than 200 million predictions. The 2026 AI Index reports that AI-related publications in the natural, physical and life sciences grew by 26% to 28% in a year, and that AI ran a complete weather forecasting pipeline, from raw observations to final weather predictions, for the first time. The objects on display are illustrations, not forecasts.',
        whyItMatters:
          'Faster, cheaper research could bring new medicines, materials and climate solutions to people sooner.',
        connections:
          'Extends the AlphaFold breakthrough of the past exhibit and the rapid spread of AI measured in the present.',
        sourceIds: [
          'nobel-chemistry-2024-press-release',
          'embl-ebi-alphafold-db',
          'stanford-hai-ai-index-2026-takeaways',
        ],
        assetIds: [],
      },
      foundations:
        'AlphaFold2’s protein structure predictions, recognised by the 2024 Nobel Prize in Chemistry; the open AlphaFold Protein Structure Database (EMBL-EBI and Google DeepMind); and AI Index evidence of AI’s growing role in the natural, physical and life sciences.',
      enablingConditions:
        'Open scientific data, shared computing power for universities and public laboratories, experiments that check AI suggestions, and researchers trained to use these tools critically.',
      remainingChallenge:
        'AI predictions still have to be confirmed by experiments, and without open data and computing power the benefits could stay concentrated in a few wealthy institutions.',
      byInvestment: {
        none: 'This pathway was not prioritised. AI still helps in some well-equipped laboratories, but most research continues much as it did in the 2020s.',
        limited: 'AI tools speed up research in data-rich fields such as protein science, but computing power and good data remain scarce elsewhere.',
        moderate: 'Shared AI research platforms and open datasets let universities and hospitals in many countries use AI in everyday research.',
        high: 'AI-assisted research is part of nearly every laboratory, and open models and data help discoveries move quickly from screen to bench to patient.',
      },
      letterFragment:
        'You chose to make AI a partner in discovery. In our time, scientists and machines search for new medicines together, and every promising idea is still tested in the laboratory.',
    },
    b: {
      strategyId: 'b',
      exhibit: {
        id: 'human-mind-future-b',
        galleryId: 'human-mind',
        period: 'future',
        yearLabel: '2046',
        title: 'The Trusted Machine',
        summary: `${FUTURE_LABEL}. Powerful AI systems are tested independently before release and monitored afterwards, much as medicines and aircraft are. People are told when AI is involved in decisions about them and can ask for an explanation, and failures are reported and investigated openly.`,
        detail:
          'This exhibit builds on real foundations. The EU AI Act sorts AI uses by level of risk, bans nine practices including social scoring, and sets strict obligations for high-risk systems. The International AI Safety Report 2026, chaired by Yoshua Bengio and drawing on over 100 independent experts, found that current techniques can reduce AI failure rates, but not to the level that many high-stakes uses require. The 2026 AI Index reports that average scores on the Foundation Model Transparency Index fell from 58 to 40 in a year. This exhibit imagines those gaps being closed.',
        whyItMatters:
          'People could rely on the AI systems that help decide on their loans, jobs or medical care, and challenge them when they get things wrong.',
        connections:
          'Responds to the rising incidents and new rules of the present exhibit, and makes the other two pathways safer to pursue.',
        sourceIds: [
          'ec-eu-ai-act',
          'international-ai-safety-report-2026',
          'stanford-hai-ai-index-2026-takeaways',
        ],
        assetIds: [],
      },
      foundations:
        'The EU AI Act’s risk-based rules, the International AI Safety Report 2026’s review of AI risks and safeguards, and AI Index tracking of transparency among major AI developers.',
      enablingConditions:
        'Independent testing laboratories, shared international standards, mandatory incident reporting, transparency about training data and capabilities, and regulators with the skills to oversee AI.',
      remainingChallenge:
        'Rules and tests must keep pace with fast-changing technology without blocking useful innovation or favouring only the largest companies.',
      byInvestment: {
        none: 'This pathway was not prioritised. Laws such as the EU AI Act remain in place, but testing and oversight struggle to keep pace with new systems.',
        limited: 'Some powerful systems are audited before release, but standards differ widely between countries and companies.',
        moderate: 'Independent laboratories test high-risk AI systems before release, and incident reporting becomes common practice.',
        high: 'Shared international standards, independent audits and clear labelling make AI as routinely tested as medicines or aircraft.',
      },
      letterFragment:
        'You chose to make AI worthy of trust. In our time, every powerful system is tested before it reaches the public, and anyone can ask why a machine made a decision about them.',
    },
    c: {
      strategyId: 'c',
      exhibit: {
        id: 'human-mind-future-c',
        galleryId: 'human-mind',
        period: 'future',
        yearLabel: '2046',
        title: 'Intelligence for Everyone',
        summary: `${FUTURE_LABEL}. AI tutors, translators and assistants work in local languages, run on affordable phones and community networks, and are free to use in schools, clinics and libraries. Teachers decide how they are used in class, and communities help shape the tools they rely on.`,
        detail:
          'According to the ITU, 2 billion people remain offline in 2026, and internet use stands at 93% in high-income countries but only 32% in low-income ones. The 2026 AI Index finds that generative AI adoption correlates strongly with GDP per person, and UNESCO’s guidance on generative AI in education calls for a human-centred approach, protection of data privacy and an age limit for independent conversations with generative AI platforms. This exhibit imagines those gaps closing.',
        whyItMatters:
          'Wider access could give more students a patient tutor, and more small clinics and businesses an expert assistant, wherever they live.',
        connections:
          'Extends the rapid adoption measured in the present exhibit to the people it has not yet reached.',
        sourceIds: [
          'itu-ff2026-press-release',
          'stanford-ai-index-2026',
          'unesco-genai-education-guidance-2023',
        ],
        assetIds: [],
      },
      foundations:
        'ITU’s 2026 estimate that 2 billion people remain offline, AI Index evidence that generative AI adoption correlates strongly with GDP per person, and UNESCO’s guidance on human-centred use of generative AI in education.',
      enablingConditions:
        'Affordable connectivity and devices, AI tools that work in local languages, teacher training, strong protection of personal data, and open or public models that schools and communities can use.',
      remainingChallenge:
        'Access alone is not enough: tools must work well in many languages and cultures, protect children’s data and support teachers rather than replace them.',
      byInvestment: {
        none: 'This pathway was not prioritised. AI tools keep improving, but mostly for people who are already online and can afford them.',
        limited: 'Free AI tools appear in more languages, but people without affordable connectivity are still left out.',
        moderate: 'Affordable connectivity and AI tutors in local languages reach many schools and clinics in low- and middle-income countries.',
        high: 'Almost everyone can use helpful AI in their own language, through affordable devices, community networks and public services.',
      },
      letterFragment:
        'You chose to share intelligence with everyone. In our time, a child in a remote village can learn from a patient tutor in her own language, on a device her family can afford.',
    },
  },

  dilemma: {
    prompt: 'How should artificial intelligence develop?',
    options: [
      {
        id: 'a',
        label: 'AI-assisted innovation',
        description: 'Put AI to work alongside scientists, engineers and doctors to speed up discovery.',
        benefit: 'Could accelerate progress on medicines, materials and climate science.',
        tradeoff: 'Benefits may concentrate where computing power and data already are, and AI results still need careful checking.',
      },
      {
        id: 'b',
        label: 'Safe and trustworthy AI',
        description: 'Invest in testing, transparency, oversight and shared standards for AI systems.',
        benefit: 'Builds public trust and reduces harm from errors, misuse and bias.',
        tradeoff: 'Careful testing and rules can slow down useful tools and add costs for small developers.',
      },
      {
        id: 'c',
        label: 'Accessible intelligence',
        description: 'Bring useful AI to everyone, in every language, through connectivity and education.',
        benefit: 'Spreads the benefits of AI to the people who are currently left out.',
        tradeoff: 'Connectivity and infrastructure must come first, and tools must be adapted to many languages and cultures.',
      },
    ],
  },
};
