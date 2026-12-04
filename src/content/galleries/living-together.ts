import type { Gallery } from '@/domain/types';
import { FUTURE_LABEL } from './planet';

/**
 * The Living Together gallery (D6): connectivity, inclusion, learning and cities. Past and
 * present exhibits state only facts found in the cited sources (see
 * `src/content/sources/living-together.ts`). Future exhibits are clearly labelled
 * speculative scenarios built on those foundations, not predictions.
 *
 * Exhibit ID convention: `<gallery>-past`, `<gallery>-present`, `<gallery>-future-<a|b|c>`.
 * Assets: none registered yet; `assetIds` are filled once licensed images are verified.
 */
export const livingTogetherGallery: Gallery = {
  id: 'living-together',
  title: 'Living Together',
  description:
    'How the internet and mobile networks connected billions of people — and the choices that will decide whether everyone can learn, belong and live safely together.',
  curatorIntro:
    'Welcome to Living Together. About three in four people on Earth now use the internet; in this room, we ask how to bring everyone else along, and how we might learn, belong and stay safe together.',
  theme: {
    accent: '#9a4e30',
    wall: '#f4ece5',
    floor: '#8b6b56',
    text: '#2d1a12',
    lighting: 'warm',
  },

  past: {
    id: 'living-together-past',
    galleryId: 'living-together',
    period: 'past',
    yearLabel: '2007–2018',
    title: 'The World Goes Online',
    summary:
      'In 2007, mobile broadband — internet access over phone networks — was still new: the ITU counted about 268 million active subscriptions worldwide. By 2018, there were 5.3 billion, and 3G or faster networks covered 90% of the world’s population. The internet began to move from desks into pockets. In December 2018, the ITU estimated that by the end of that year, for the first time, more than half of humanity — 51.2%, or about 3.9 billion people — would be using the internet.',
    detail:
      'The growth was fast but uneven. Between 2005 and 2018, the share of people online rose from 51.3% to 80.9% in developed countries, from 7.7% to 45.3% in developing countries, and from 2.1% to 24.4% in Africa. Over the same period, the share of households with internet access at home climbed from less than 20% to almost 60%. The ITU revises its estimates as new data arrive, so later editions can give different figures for the same years.',
    whyItMatters:
      'In little more than a decade, going online stopped being mainly a privilege of richer countries and became part of everyday life for about half of humanity: a way to learn, work, find information and stay close to family far away.',
    connections:
      'The networks built in these years raised the question of the 2020s: who is still left offline? See the present-day exhibit on digital inclusion.',
    sourceIds: ['itu-ict-estimates-2018', 'itu-ff2026-press-release'],
    assetIds: [],
  },

  present: {
    id: 'living-together-present',
    galleryId: 'living-together',
    period: 'present',
    yearLabel: '2026',
    title: 'Closing the Digital Divide',
    summary:
      'In 2026, an estimated 6.3 billion people — 76% of the world’s population — are using the internet, according to the ITU. Yet 2 billion people remain offline, and the gaps are wide. Internet use stands at 93% in high-income countries but only 32% in low-income countries, and at 79% among men but 74% among women; 82% of urban residents have access to the internet, compared with 63% in rural areas.',
    detail:
      'Connection is getting cheaper, but it is not yet affordable everywhere: in 2026, the global median price of a data-only mobile broadband plan fell to 1.2% of gross national income (GNI) per person, but in the least developed countries it remains at 6.1%. In low-income countries, only about one rural resident in six (17%) is online. In 2022, the ITU and the Office of the UN Secretary-General’s Envoy on Technology set out 2030 targets for universal and meaningful connectivity, including internet use by everyone aged 15 or older and entry-level broadband costing less than 2% of monthly GNI per person. Figures are the latest ITU estimates available at the time of writing.',
    whyItMatters:
      'Without a connection, it is harder to find work, reach public services, learn online or take part in the conversations that shape a community. Who gets connected next will shape who can take part in a digital society.',
    connections:
      'Built on the rapid spread of mobile broadband in the past exhibit. Three possible futures branch from here: lifelong education, inclusive communities, or resilient cities.',
    sourceIds: ['itu-ff2026-press-release', 'itu-ff2026-urban-rural', 'itu-umc-targets-2030'],
    assetIds: [],
  },

  future: {
    a: {
      strategyId: 'a',
      exhibit: {
        id: 'living-together-future-a',
        galleryId: 'living-together',
        period: 'future',
        yearLabel: '2046',
        title: 'Learning for Life',
        summary: `${FUTURE_LABEL}. Learning no longer ends at the school gate. Every child completes school, and adults return to learn throughout their lives — in libraries, community centres, workplaces and online — whenever work, technology or simple curiosity calls for it.`,
        detail:
          'UNESCO reported in March 2026 that the number of children out of school had risen for the seventh year in a row, to 273 million. This comes despite real progress: since 2000, enrolment in primary and secondary education has grown by 327 million, and upper secondary completion has risen from 37% to 61%. This exhibit imagines that progress resuming and extending to every stage of life. The objects on display are illustrations, not forecasts.',
        whyItMatters:
          'For ordinary people, the chance to keep learning could mean adapting when work changes, understanding new technologies and taking a fuller part in community life at any age.',
        connections:
          'Turns the connectivity of the present exhibit into opportunity: being online matters most when people have the skills to use it.',
        sourceIds: ['unesco-out-of-school-2026', 'itu-umc-targets-2030'],
        assetIds: [],
      },
      foundations:
        'UNESCO’s 2026 finding that 273 million children are out of school despite large gains in enrolment and completion since 2000, and the UN connectivity target that by 2030 more than 70% of people aged 15 or older should have basic digital skills (ITU).',
      enablingConditions:
        'Well-trained and fairly paid teachers, free or affordable schooling, recognised courses and credentials for adults, public libraries and community learning centres, and affordable connectivity so that online learning reaches everyone.',
      remainingChallenge:
        'Lifelong learning needs time, money and motivation; without targeted support, it risks serving mainly those who already had a good education.',
      byInvestment: {
        none: 'This pathway was not prioritised. Schools keep teaching, but out-of-school numbers stay high, and adult learning depends on what people can find and afford on their own.',
        limited: 'More children finish school, but courses for adults remain scattered and mostly reach people who are already well educated.',
        moderate: 'Most young people complete secondary school, and adults can return to learn at libraries, colleges and online at little or no cost.',
        high: 'Every child completes school, and learning throughout life becomes a right: anyone, at any age, can retrain or simply learn for the joy of it.',
      },
      letterFragment:
        'You chose to keep learning at every age. In our time, a grandmother and her grandson can share a classroom, and both are welcome there.',
    },
    b: {
      strategyId: 'b',
      exhibit: {
        id: 'living-together-future-b',
        galleryId: 'living-together',
        period: 'future',
        yearLabel: '2046',
        title: 'The Inclusive Neighbourhood',
        summary: `${FUTURE_LABEL}. Streets, homes, transport and digital services are designed from the start for people of every age, ability and background. Ramps, captions, sign language and easy-to-read information are ordinary features, and the people who rely on them help plan the places where they live.`,
        detail:
          'The WHO estimates that 1.3 billion people — 16% of the world’s population, or 1 in 6 — experience significant disability, and that some persons with disabilities die up to 20 years earlier than those without disabilities. WHO describes disability as the result of an interaction between health conditions and environmental and personal factors, so the way places and services are designed matters. Gaps persist online too: in 2026, 79% of men use the internet, compared with 74% of women (ITU). This exhibit imagines communities that remove those barriers.',
        whyItMatters:
          'Accessible design can help far more people than it targets: a step-free entrance serves wheelchair users, parents with prams and travellers with suitcases alike.',
        connections:
          'Extends the digital inclusion of the present exhibit to every part of community life; works alongside lifelong learning and resilient cities.',
        sourceIds: ['who-disability-fact-sheet-2026', 'itu-ff2026-press-release'],
        assetIds: [],
      },
      foundations:
        'WHO’s estimate that 1.3 billion people (1 in 6) experience significant disability and face many health inequities, and ITU data showing a persistent gender gap in internet use (79% of men versus 74% of women in 2026).',
      enablingConditions:
        'Accessibility written into building codes, transport and digital services; persons with disabilities, older people and other excluded groups involved in local decisions; affordable assistive technology; and sustained action against stigma and discrimination.',
      remainingChallenge:
        'Adapting existing streets, buildings and services is slow and costly, and prejudice can outlast any ramp.',
      byInvestment: {
        none: 'This pathway was not prioritised. New buildings slowly become more accessible, but many people still meet stairs, unreadable forms and services they cannot use.',
        limited: 'Accessibility rules improve for new buildings and public websites, but older neighbourhoods and services lag behind.',
        moderate: 'Most public spaces, transport and digital services are accessible, and community centres reach out to people at risk of isolation.',
        high: 'Communities are designed with everyone from the start; people of every age, ability and background take a full part in civic life.',
      },
      letterFragment:
        'You chose to build communities with room for everyone. In our time, every doorway, screen and town meeting is designed so that no one is left outside.',
    },
    c: {
      strategyId: 'c',
      exhibit: {
        id: 'living-together-future-c',
        galleryId: 'living-together',
        period: 'future',
        yearLabel: '2046',
        title: 'The Resilient City',
        summary: `${FUTURE_LABEL}. Cities are built to bend without breaking. Shaded streets and parks that soak up floodwater protect neighbourhoods, informal settlements are upgraded into safe homes with clean water, and early warnings reach every phone before a storm or heatwave arrives.`,
        detail:
          'According to UN DESA, cities were home to 45% of the world’s 8.2 billion people in 2025, up from 20% in 1950, and two-thirds of global population growth to 2050 is projected to take place in cities. UN-Habitat reported in 2026 that more than 1.1 billion people live in slums and informal settlements, and that disasters affected an average of 123 million people a year between 2015 and 2024. This exhibit imagines cities that grow safely and protect the people most at risk.',
        whyItMatters:
          'For ordinary people, a resilient city could mean a safe home, cooler streets in summer and warnings in time to protect family and belongings.',
        connections:
          'Builds on the connected world of the past and present exhibits: the networks that link people can also carry warnings and coordinate help.',
        sourceIds: ['undesa-wup-2025', 'unhabitat-sdg11-report-2026', 'itu-ff2026-press-release'],
        assetIds: [],
      },
      foundations:
        'UN DESA’s World Urbanization Prospects 2025 (45% of humanity lives in cities, where most future population growth is projected), UN-Habitat’s 2026 findings on slums and disasters, and ITU’s estimate that 84% of people aged 10 and over own a mobile phone.',
      enablingConditions:
        'Upgrading informal settlements with secure tenure, safe water and sanitation; green spaces and climate-proof infrastructure; early-warning systems that reach everyone; and planning that involves the residents most at risk.',
      remainingChallenge:
        'Adapting existing cities is expensive and slow, and protecting one district must not push risks or rising rents onto poorer ones.',
      byInvestment: {
        none: 'This pathway was not prioritised. Cities keep growing, but informal settlements expand faster than they are upgraded, and heatwaves and floods still hit the most exposed districts hardest.',
        limited: 'A few flagship projects — new parks, flood defences, warning systems — protect central districts, while many informal neighbourhoods remain exposed.',
        moderate: 'Many cities upgrade informal settlements and plant shade and green space, and early warnings reach most residents before disasters strike.',
        high: 'Cities everywhere are designed for a changing climate: every resident has a safe home and clean water, green spaces cool the streets, and warnings reach everyone in time.',
      },
      letterFragment:
        'You chose to build cities that can weather the storm. In our time, when the heat or the floods come, every neighbourhood is ready, and no one faces them alone.',
    },
  },

  dilemma: {
    prompt: 'How should we improve society?',
    options: [
      {
        id: 'a',
        label: 'Lifelong education',
        description: 'Make sure every child completes school and every adult can keep learning throughout life.',
        benefit: 'Gives people the skills to adapt as work, technology and society change.',
        tradeoff: 'Takes years to pay off and needs sustained funding for teachers and courses.',
      },
      {
        id: 'b',
        label: 'Inclusive communities',
        description: 'Design streets, services and technology so that people of every age, ability and background can take part.',
        benefit: 'Opens public life to everyone, including the 1 in 6 people worldwide who live with significant disability.',
        tradeoff: 'Adapting existing buildings and services is slow and costly, and attitudes take time to change.',
      },
      {
        id: 'c',
        label: 'Resilient cities',
        description: 'Prepare growing cities for heat, floods and other disasters, starting with the neighbourhoods most at risk.',
        benefit: 'Protects the growing share of humanity that lives in cities from disasters and unsafe housing.',
        tradeoff: 'Needs large upfront investment, and its benefits are least visible in the years when disaster does not strike.',
      },
    ],
  },
};
