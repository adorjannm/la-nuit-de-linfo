import type { TopicContent } from '../contracts';

export const sports: TopicContent = {
  id: 'sports',
  name: 'Sports',
  motto: 'The essence of life',
  intro:
    'The last room is a running track, a pool lane and a stadium in one. Four moments when people moved together, and the world watched.',
  dilemma: 'One of these four never happened. Which one does history lose?',
  items: [
    {
      id: 'sports-bolt-958',
      topic: 'sports',
      slot: 0,
      era: 'past',
      year: 2009,
      yearLabel: '2009',
      title: '100 m in 9.58 seconds',
      tagline: 'Berlin, 2009: the fastest a human has ever run.',
      story:
        'On 16 August 2009, in the Olympiastadion in Berlin, Usain Bolt ran the 100 metres at the World Championships in 9.58 seconds. He had set the previous record, 9.69, at the Beijing Olympics a year earlier, and he took another 0.11 seconds off it. The mark has stood ever since. For ten seconds a crowd of strangers, in the stadium and in front of screens around the world, held the same breath. A record is only a number on a clock. This one told people the limit of the human body was further away than they had thought.',
      facts: [
        { label: 'Winning time', value: '9.58 s' },
        { label: 'Previous record (Beijing 2008)', value: '9.69 s' },
        { label: 'Venue', value: 'Olympiastadion, Berlin' },
      ],
      sourceNote: 'World Athletics, 100 metres world record and 2009 World Championships results',
      ifErased: 'Without it, the sprint has no single moment the whole planet remembers, and the limit stays a guess.',
      art: {
        alt: 'A starting block on a red track, a digital clock frozen above it, its light bending into a stretched sprinter silhouette',
      },
      ripple: { sports: -10, culture: -6, health: -3 },
      rippleNotes: {
        sports: 'Without it, athletics loses the image that made a stopwatch a global event.',
        culture: 'Without it, the world has one fewer shared moment to point at and say it was there.',
        health: 'Without it, fewer children copy the fastest man alive onto a neighbourhood track.',
      },
    },
    {
      id: 'sports-london-paralympics',
      topic: 'sports',
      slot: 1,
      era: 'past',
      year: 2012,
      yearLabel: '2012',
      title: 'A sold-out Paralympic Games',
      tagline: 'London, 2012: disabled athletes, full stands, prime time.',
      story:
        'From 29 August to 9 September 2012, London staged the Paralympic Games, and the stadiums were full. About 2.7 million tickets were sold, a record for the Paralympics, and some 4,200 athletes took part. The movement had started in 1948 at Stoke Mandeville, a hospital in England, as a sports day for injured veterans. In 2012 it became something people queued for and watched at home in the evening. Disabled athletes were seen as athletes first, and cities, broadcasters and sponsors found they had to plan for the whole audience.',
      facts: [
        { label: 'Tickets sold', value: 'about 2.7 million' },
        { label: 'Athletes', value: 'about 4,200' },
        { label: 'Dates', value: '29 Aug to 9 Sep 2012' },
      ],
      sourceNote: 'International Paralympic Committee, London 2012 Paralympic Games facts and figures',
      ifErased: 'Without it, disability sport stays a side event, and cities keep building for only part of their public.',
      art: {
        alt: 'A racing wheelchair and a running blade side by side on one curved track, lit from above like a stadium roof',
      },
      ripple: { sports: -20, health: -8, society: -12, technology: -6 },
      rippleNotes: {
        sports: 'Without it, the Paralympics stay a niche event and a whole field of athletes goes unseen.',
        health: 'Without it, rehabilitation and adaptive sport get less attention, money and ambition.',
        society: 'Without it, disability stays easier to ignore, in stadiums and in streets.',
        technology: 'Without it, prosthetics and mobility design lose a high-profile showcase and its funding.',
      },
    },
    {
      id: 'sports-refugee-team',
      topic: 'sports',
      slot: 2,
      era: 'present',
      year: 2016,
      yearLabel: '2016',
      title: 'The Refugee Olympic Team',
      tagline: 'Rio, 2016: ten athletes, one flag, no country to carry.',
      story:
        'At the opening ceremony in Rio de Janeiro in August 2016, ten athletes walked in under the Olympic flag as the first Refugee Olympic Team. They came from South Sudan, Syria, the Democratic Republic of the Congo and Ethiopia, and they had fled war and violence. The International Olympic Committee created the team so they could compete without a national team to represent them. There were runners, swimmers and judoka among them. The team has returned at every Summer Games since, and it gives a number a face: people who are displaced are also people with talent, training and a lane to race in.',
      facts: [
        { label: 'Athletes in Rio 2016', value: '10' },
        { label: 'Countries of origin', value: '4' },
        { label: 'Athletes in Tokyo 2020', value: '29' },
      ],
      sourceNote: 'International Olympic Committee, Refugee Olympic Team Rio 2016 and Tokyo 2020',
      ifErased:
        'Without it, displaced athletes stay invisible, and the Games never say that everyone belongs on the start line.',
      art: {
        alt: 'Five rings woven from rope and light, one flag with no emblem fluttering beneath them, a lane marked for each runner',
      },
      ripple: { sports: -15, society: -12, culture: -4 },
      rippleNotes: {
        sports: 'Without it, talented athletes who are displaced have no route to the Games.',
        society: 'Without it, refugees are seen mostly as a statistic and less often as neighbours with ambitions.',
        culture: 'Without it, a powerful story of arrival and belonging is never told on the world stage.',
      },
    },
    {
      id: 'sports-paris-parity',
      topic: 'sports',
      slot: 3,
      era: 'present',
      year: 2024,
      yearLabel: '2024',
      title: 'Paris: as many women as men',
      tagline: 'Paris, 2024: the first Games with equal places for women and men.',
      story:
        "The Paris Games ran from 26 July to 11 August 2024, and for the first time the International Olympic Committee gave women and men the same number of athlete places: 5,250 each. Women had first competed at the Olympics in Paris in 1900, when 22 of the 997 athletes were women. A century and a quarter later the start list was balanced. The opening ceremony took place on the Seine rather than in a stadium, and the Games looked more like the people watching them. The start list is equal. Much of what surrounds it is still catching up.",
      facts: [
        { label: "Women's athlete places", value: '5,250' },
        { label: "Men's athlete places", value: '5,250' },
        { label: 'Dates', value: '26 Jul to 11 Aug 2024' },
      ],
      sourceNote: 'International Olympic Committee, Paris 2024 gender equality and quota allocation',
      ifErased:
        'Without it, equal opportunity stays a promise on paper, and the world keeps debating whether girls belong in sport.',
      art: {
        alt: 'Two identical pairs of running shoes on a podium, one pair laced in light, a single torch burning between them',
      },
      ripple: { sports: -24, society: -14, culture: -6 },
      rippleNotes: {
        sports: "Without it, half of the world's athletes still compete for a smaller share of places.",
        society: 'Without it, equal treatment in public life loses its most visible global example.',
        culture: 'Without it, fewer girls see women celebrated as champions on the biggest stage.',
      },
    },
  ],
  future: {
    headline: 'In 2046 the stadium looks like the street outside it.',
    summary:
      'The traveller saw sport as a place where everyone arrives with a different body, a different passport and the same rules. Matches are watched together from far away, and playing is something children do every day. It is fiction, but it follows the four moments on show.',
    baseline: 78,
    milestones: [
      {
        id: 'sports-2046-every-body-games',
        title: 'The every-body Games',
        witnessed:
          'One Games, one stadium and one ticket office. Paralympic and Olympic events share the same crowds, the same prime-time slots and the same prize ceremonies.',
        dependsOn: [
          {
            itemId: 'sports-london-paralympics',
            effect: 'diminished',
            yours:
              'The Paralympics still exist, but they are held after the main event in half-empty venues, and few people outside the movement follow them.',
          },
          {
            itemId: 'sports-paris-parity',
            effect: 'delayed',
            yours:
              'Equal places for women and men arrive decades late, so the shared Games take much longer to feel normal.',
          },
        ],
      },
      {
        id: 'sports-2046-worldwide-final',
        title: 'The final everyone watches',
        witnessed:
          'A single sprint final holds a billion people on their phones at once, from a village square to a city rooftop, and the record that falls is the talk of every school.',
        dependsOn: [
          {
            itemId: 'sports-bolt-958',
            effect: 'diminished',
            yours: 'Athletics stays a niche sport, its records known to fans and forgotten by everyone else.',
          },
          {
            itemId: 'technology-smartphone',
            effect: 'diminished',
            yours: 'Live sport reaches mostly those who own a television, and far fewer people watch it together.',
          },
          {
            itemId: 'culture-streaming',
            effect: 'delayed',
            yours:
              'Matches stay locked behind a few broadcast contracts for years longer, so the global audience arrives late.',
          },
        ],
      },
      {
        id: 'sports-2046-every-child-a-team',
        title: 'Every child has a team',
        witnessed:
          'Every district has a pitch, a pool and a coach, and displaced children join a club within weeks of arriving, with a kit that fits.',
        dependsOn: [
          {
            itemId: 'sports-refugee-team',
            effect: 'lost',
            yours:
              'Displaced young people have no role model to follow into sport, and clubs rarely open their doors to them.',
          },
          {
            itemId: 'sports-paris-parity',
            effect: 'diminished',
            yours: "Girls' teams exist in some places and not in others, and the ones that do exist are underfunded.",
          },
          {
            itemId: 'health-mrna-vaccines',
            effect: 'delayed',
            yours:
              'Stadiums, pools and school pitches take far longer to reopen safely after the pandemic, and a generation loses its habit of playing.',
          },
        ],
      },
    ],
    verdicts: {
      better: 'Your 2046 plays more, and more fairly, than the one the traveller saw.',
      same: "Your 2046 plays much as the traveller's did: the stadiums are full and the lanes are open.",
      worse: 'Your 2046 plays less and watches more alone, and the start line is not open to everyone.',
      collapsed:
        'In your 2046 sport has withdrawn from public life: few stadiums, few children on pitches, and very few shared moments.',
    },
  },
};
