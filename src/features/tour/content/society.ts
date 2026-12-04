import type { TopicContent } from '../contracts';

export const society: TopicContent = {
  id: 'society',
  name: 'Society',
  motto: 'How we live together',
  intro:
    'Four changes in how people pay, connect, protect their privacy and work. Not all of them came without a price.',
  dilemma: 'One of these four never happened. Which one does history lose?',
  items: [
    {
      id: 'society-mobile-money',
      topic: 'society',
      slot: 0,
      era: 'past',
      year: 2007,
      yearLabel: '2007',
      title: 'M-Pesa puts money on a phone',
      tagline: 'A bank account that fits in a basic mobile phone.',
      story:
        'In March 2007, Safaricom launched M-Pesa in Kenya, a service for sending and receiving money by text message on an ordinary mobile phone. A worker in Nairobi could send wages home to a village in minutes, without a bank branch or a journey. Agents at small shops turned cash into balance and back again. The service grew into a way of saving, paying bills and borrowing for millions of people, and it showed that financial inclusion could start with a basic handset.',
      facts: [
        { label: 'Launched', value: 'March 2007, Kenya' },
        { label: 'Operator', value: 'Safaricom' },
        { label: 'Kenyan households lifted out of poverty, 2008–2014', value: 'About 194,000' },
      ],
      sourceNote: 'Suri and Jack, Science, 2016; Safaricom',
      ifErased:
        'Without it, millions stay outside the banking system, and sending money home is slow and risky.',
      art: { alt: 'A chunky basic phone on the plinth, a thread of golden light looping out of it into the distance.' },
      ripple: { society: -22, health: -6, technology: -7 },
      rippleNotes: {
        society: 'Without M-Pesa, millions of people stay without a safe way to save, send or borrow money.',
        health: 'Without M-Pesa, paying for clinics, transport and medicine in remote places is harder.',
        technology: 'Without M-Pesa, mobile payments never spread beyond rich-country banking.',
      },
    },
    {
      id: 'society-billion-network',
      topic: 'society',
      slot: 1,
      era: 'past',
      year: 2012,
      yearLabel: '2012',
      title: 'A billion people on one network',
      tagline: 'The first social network to reach one billion users.',
      story:
        'In October 2012, Facebook announced that one billion people had used it in a single month. Families split by oceans could share a photo the same day, and communities, volunteers and campaigns found each other at a scale never seen before. The same design rewarded attention above everything else. Over the years it was blamed for spreading falsehoods, for pressure on young people and for scandals over how personal data was used. The exhibit shows both the connection and the cost.',
      facts: [
        { label: 'Monthly active users', value: '1 billion' },
        { label: 'Announced', value: '4 October 2012' },
      ],
      sourceNote: 'Facebook press release, 4 October 2012',
      ifErased:
        'Without it, fewer people find their communities online, and some of the pressure of the feed never appears.',
      art: { alt: 'A glass sphere crowded with tiny points of light joined by threads, some of the threads fraying.' },
      ripple: { society: -13, culture: -9, health: 5 },
      rippleNotes: {
        society: 'Without the network, scattered families and communities lose their easiest way to stay in touch.',
        culture: 'Without the network, new voices and creators lose their easiest route to a worldwide audience.',
        health: 'Without the network, there is less endless scrolling, and some minds are calmer for it.',
      },
    },
    {
      id: 'society-gdpr',
      topic: 'society',
      slot: 2,
      era: 'present',
      year: 2018,
      yearLabel: '2018',
      title: 'GDPR makes privacy a right',
      tagline: 'Europe gives personal data an enforceable set of rules.',
      story:
        'On 25 May 2018, the European Union’s General Data Protection Regulation began to apply. It gave people the right to see the data held about them, to correct it, to have it erased and to take it elsewhere. Organisations must explain why they collect data and protect it, or face fines. Because it covers anyone handling the data of people in the EU, companies far outside Europe changed their practices. Many other countries wrote their own laws in its image.',
      facts: [
        { label: 'Applied from', value: '25 May 2018' },
        { label: 'Maximum fine', value: '€20 million or 4 % of global turnover' },
      ],
      sourceNote: 'Regulation (EU) 2016/679, EUR-Lex',
      ifErased:
        'Without it, people have no right to see or delete their data, and breaches carry little penalty.',
      art: { alt: 'A glass cube holding a small glowing key, with a heavy brass lock closing on one side.' },
      ripple: { society: -16, technology: -6, health: -5 },
      rippleNotes: {
        society: 'Without GDPR, people have little say over who collects and sells their personal data.',
        technology: 'Without GDPR, companies build products with weak data protection and little accountability.',
        health: 'Without GDPR, medical and personal records are protected by weaker rules.',
      },
    },
    {
      id: 'society-remote-work',
      topic: 'society',
      slot: 3,
      era: 'present',
      year: 2020,
      yearLabel: '2020',
      title: 'The great remote-work shift',
      tagline: 'Offices empty and kitchen tables become desks within weeks.',
      story:
        'After the WHO declared COVID-19 a pandemic on 11 March 2020, offices closed and millions of people began working from home within weeks. Surveys of the United States found the share of paid workdays done at home rising from about 5 % before the pandemic to over 60 % in the spring. Commutes shrank, and parents, carers and people far from big cities gained choices. The shift also brought isolation, blurred working hours and less contact between colleagues. Remote work remained part of working life afterwards.',
      facts: [
        { label: 'Pandemic declared', value: '11 March 2020' },
        { label: 'US workdays from home, before 2020', value: 'About 5 %' },
        { label: 'US workdays from home, spring 2020', value: 'Over 60 %' },
      ],
      sourceNote: 'WHO; Barrero, Bloom and Davis, Survey of Working Arrangements and Attitudes',
      ifErased:
        'Without it, the daily commute stays the rule, and work stays tied to a few expensive cities.',
      art: { alt: 'A small desk and lamp floating inside a glowing window frame, the office walls dissolving around it.' },
      ripple: { society: -10, planet: -5, health: -4, technology: -4 },
      rippleNotes: {
        society: 'Without the shift, flexible work stays rare, and carers and rural workers have fewer options.',
        planet: 'Without the shift, many more daily commutes keep adding emissions.',
        health: 'Without the shift, people with illness or caring duties find it harder to keep working.',
        technology: 'Without the shift, video and collaboration tools never reach everyday use.',
      },
    },
  ],
  future: {
    headline: 'A more connected society, still learning its manners',
    summary:
      'The traveller saw people who could move money, find each other and work from almost anywhere. Trust had to be rebuilt along the way, after painful lessons about data and attention. By 2046, rules and habits had caught up with the technology.',
    baseline: 79,
    milestones: [
      {
        id: 'society-2046-open-wallets',
        title: 'Everyone can pay and be paid',
        witnessed:
          'Nearly every adult holds a digital account, and a street trader can take payment from a customer in another country. Remittances arrive in seconds, for pennies.',
        dependsOn: [
          {
            itemId: 'society-mobile-money',
            effect: 'lost',
            yours: 'Mobile money never takes off, and millions stay cash-only, far from banks.',
          },
          {
            itemId: 'technology-smartphone',
            effect: 'delayed',
            yours: 'Payment apps wait for cheap smartphones, and the shift to digital money arrives decades late.',
          },
        ],
      },
      {
        id: 'society-2046-private-by-default',
        title: 'Privacy by default',
        witnessed:
          'People own their data, and services ask before they take it. A person can see who holds their records and move them with a click.',
        dependsOn: [
          {
            itemId: 'society-gdpr',
            effect: 'diminished',
            yours: 'Privacy rules are patchy and weakly enforced, and most services collect what they like.',
          },
          {
            itemId: 'society-billion-network',
            effect: 'delayed',
            yours: 'Without a data scandal at that scale, public pressure for strong rules builds much more slowly.',
          },
          {
            itemId: 'technology-generative-ai',
            effect: 'diminished',
            yours: 'Without a common standard, AI services take in personal data with little consent.',
          },
        ],
      },
      {
        id: 'society-2046-work-anywhere',
        title: 'Work follows people',
        witnessed:
          'Many jobs can be done from a village, a city or a train, and teams meet in person by choice. Small towns have regained young families who no longer need to move away.',
        dependsOn: [
          {
            itemId: 'society-remote-work',
            effect: 'lost',
            yours: 'Work stays tied to a handful of cities, and the daily commute stays the norm.',
          },
          {
            itemId: 'society-billion-network',
            effect: 'diminished',
            yours: 'Online communities of colleagues and freelancers are thin, and remote work feels lonelier.',
          },
          {
            itemId: 'technology-smartphone',
            effect: 'diminished',
            yours: 'Without pocket computers, working from anywhere means a heavy bag and a hunt for a desk.',
          },
        ],
      },
    ],
    silverLinings: [
      {
        itemId: 'society-billion-network',
        title: 'Calmer, slower feeds',
        yours:
          'With no single giant feed competing for attention, people spend more time in smaller groups, and anxiety and endless scrolling are less of a problem.',
      },
    ],
    verdicts: {
      better: 'Your 2046 is a more open and trusting society than the one the traveller saw.',
      same: 'Your 2046 holds together much like the one the traveller saw.',
      worse: 'Your 2046 is a more closed and unequal society than the one the traveller saw.',
      collapsed: 'Your 2046 has lost much of what let people pay, connect and trust one another.',
    },
  },
};
