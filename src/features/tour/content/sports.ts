import type { TopicContent } from '../contracts';

export const sports: TopicContent = {
  id: 'sports',
  name: 'Sports',
  motto: 'The essence of life',
  intro:
    'The last room is a running track, a pool lane and a football pitch in one. Four moments when people moved together, and the world watched.',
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
      id: 'sports-messi-world-cup',
      topic: 'sports',
      slot: 2,
      era: 'present',
      year: 2022,
      yearLabel: '2022',
      title: 'Messi lifts the World Cup',
      tagline: 'Lusail, 2022: a 3–3 final, a shoot-out, and a long wait ended.',
      story:
        'On 18 December 2022, at Lusail Stadium in Qatar, Argentina and France played the World Cup final. It ended 3–3 after extra time. Lionel Messi, aged 35 and at his fifth World Cup, scored twice; Kylian Mbappé answered with a hat-trick for France. Argentina won the shoot-out 4–2 and took its third title, its first since 1986. Messi was named best player of the tournament for the second time. Many call it the greatest final ever played, and both teams made it so. For millions of people, on the same night, a career-long wait was over.',
      facts: [
        { label: 'Final score', value: '3–3 after extra time, 4–2 on penalties' },
        { label: 'Goals by Messi in the final', value: '2 goals' },
        { label: 'Messi World Cup appearances (record)', value: '26 matches' },
      ],
      sourceNote: 'FIFA, 2022 World Cup official match report (Argentina v France) and tournament awards',
      ifErased:
        'Without it, the greatest final is never played, and a generation of fans never sees the long wait end.',
      art: {
        alt: 'A classic panelled football on a disc of turf under a shaft of light, a golden cup outline behind it, a glowing 10 and 3 – 3 floating above',
      },
      // The one deliberate exception to the ripple ranges (asked for by the team): erasing this
      // exhibit hurts every room, badly. The engine names the timeline it leaves.
      // Sports itself falls to zero: the weight is far beyond what the index can lose.
      ripple: { planet: -50, society: -50, health: -50, technology: -50, culture: -50, exploration: -50, sports: -200 },
      rippleNotes: {
        planet: 'Without that night, a billion people have one reason fewer to feel they share a planet.',
        society: 'Without that final, strangers on five continents never hold their breath together.',
        health: 'Without it, a generation of children has one hero fewer to chase a ball after.',
        technology: 'Without a final the whole world streams at once, the networks that carry it are built later and smaller.',
        culture: 'Without it, the story every café retells for twenty years is never told.',
        exploration: 'Without proof that the impossible ending happens, fewer people sign up for the long shots.',
        sports: 'Without that final, a generation never learns what a last chance looks like.',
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
      'The 2046 on record treats sport as a place where everyone arrives with a different body, a different passport and the same rules. Finals are watched together from far away, and playing is something children do every day. It is fiction, but it follows the four moments on show.',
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
        id: 'sports-2046-ferencvaros-ten',
        title: 'Ten in a row for Ferencváros',
        witnessed:
          'Ferencváros of Budapest lift the Champions League for the tenth season running, led by their manager, Mr Mekk. Nobody outside Hungary predicted the first title; nobody anywhere bets against the eleventh.',
        dependsOn: [
          {
            itemId: 'sports-messi-world-cup',
            effect: 'lost',
            yours:
              'Without the 2022 final nobody believes in endings like that. Mr Mekk never takes the job, and Ferencváros go out in the qualifying rounds.',
          },
          {
            itemId: 'technology-deep-learning',
            effect: 'diminished',
            yours: 'Without machines that learn from every match, Mr Mekk scouts by hand: Ferencváros win three titles, not ten.',
          },
          {
            itemId: 'sports-bolt-958',
            effect: 'delayed',
            yours:
              'Without the sprint science that followed 9.58, the squad takes years longer to find its speed, and the run of titles starts a decade late.',
          },
        ],
      },
      {
        id: 'sports-2046-every-child-a-team',
        title: 'Every child has a team',
        witnessed:
          'Every district has a pitch, a pool and a coach, and every child, girl or boy, new arrival or not, joins a club with a kit that fits and a number on the back.',
        dependsOn: [
          {
            itemId: 'sports-messi-world-cup',
            effect: 'lost',
            yours:
              'Children have one fewer hero to copy in the park, and many never ask a club to let them play.',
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
      better: 'Your 2046 plays more, and more fairly, than the 2046 on record.',
      same: "Your 2046 plays much as the 2046 on record: the stadiums are full and the lanes are open.",
      worse: 'Your 2046 plays less and watches more alone, and the start line is not open to everyone.',
      collapsed:
        'In your 2046 sport has withdrawn from public life: few stadiums, few children on pitches, and very few shared moments.',
    },
  },
};
