import type { TopicContent } from '../contracts';

export const health: TopicContent = {
  id: 'health',
  name: 'Health',
  motto: 'How we live better',
  intro:
    'Four moments when medicine changed what a diagnosis, a childhood or a pandemic could mean. Walk toward today and read the plaques.',
  dilemma: 'One of these four never happened. Which one does history lose?',
  items: [
    {
      id: 'health-hpv-vaccine',
      topic: 'health',
      slot: 0,
      era: 'past',
      year: 2006,
      yearLabel: '2006',
      title: 'A vaccine against cervical cancer',
      tagline: 'A shot against the virus behind most cervical cancers.',
      story:
        'On 8 June 2006 the US Food and Drug Administration licensed Gardasil, a vaccine against the human papillomavirus types that cause most cervical cancers. It rests on virus-like particles, a technique developed by Ian Frazer and Jian Zhou at the University of Queensland. Alongside the older hepatitis B vaccine, which protects against liver cancer, it showed that a vaccine could stop a common cancer before it began. Today school programmes in many countries offer it to young teenagers, and the World Health Organization has set a global goal to make cervical cancer a rarity.',
      facts: [
        { label: 'Licensed by the US FDA', value: '8 June 2006' },
        { label: 'Nobel Prize for the HPV and cervical cancer link', value: '2008' },
        { label: 'WHO 2030 target: girls vaccinated by age 15', value: '90 %' },
      ],
      sourceNote:
        'US FDA approval announcement, June 2006; WHO, Global strategy to accelerate the elimination of cervical cancer, 2020',
      ifErased:
        'Without it, cervical cancer stays a common killer of women in midlife, and screening has to carry the whole burden.',
      art: {
        alt: 'A tall glass syringe standing upright on the plinth, a ring of small glowing spheres, each one a virus-like particle, orbiting its needle.',
      },
      ripple: { health: -12, society: -5, culture: -3 },
      rippleNotes: {
        health: 'Without the HPV vaccine, far more women develop cervical cancer and screening has to catch it late.',
        society: 'Without the HPV vaccine, more families lose mothers and carers in the middle of their working lives.',
        culture: 'Without the HPV vaccine, more women die before they can add their work and voices to the arts.',
      },
    },
    {
      id: 'health-crispr',
      topic: 'health',
      slot: 1,
      era: 'past',
      year: 2012,
      yearLabel: '2012',
      title: 'Gene editing with CRISPR-Cas9',
      tagline: 'A programmable pair of molecular scissors for DNA.',
      story:
        'In June 2012 Jennifer Doudna and Emmanuelle Charpentier, with colleagues, published in Science how a bacterial defence system, CRISPR-Cas9, can be programmed to cut DNA at a chosen place. Editing a gene, once slow and costly, became something a small laboratory could do. The method now serves medicine and agriculture alike. Doudna and Charpentier received the 2020 Nobel Prize in Chemistry, and in late 2023 the first CRISPR therapy for sickle cell disease and beta thalassaemia was approved.',
      facts: [
        { label: 'Key paper published in Science', value: 'June 2012' },
        { label: 'Nobel Prize in Chemistry', value: '2020' },
        { label: 'First CRISPR therapy approved (UK, then US)', value: 'Nov and Dec 2023' },
      ],
      sourceNote:
        'Jinek et al., Science, 2012; Nobel Prize in Chemistry 2020 press release; UK MHRA and US FDA approvals of Casgevy, 2023',
      ifErased:
        'Without it, genetic disease stays out of reach for treatment, and crop breeding keeps its slower, older tools.',
      art: {
        alt: 'Two brass blades, like open scissors, hovering over a double helix of light, with a single bright segment lifted out of the strand.',
      },
      ripple: { health: -18, planet: -8, technology: -7, society: -4 },
      rippleNotes: {
        health: 'Without CRISPR, inherited blood diseases and other genetic conditions wait far longer for a treatment.',
        planet: 'Without CRISPR, breeders have fewer ways to build crops that resist drought and disease.',
        technology: 'Without CRISPR, biotechnology loses its most widely used tool for editing living cells.',
        society: 'Without CRISPR, families living with inherited disease keep waiting for options that never arrive.',
      },
    },
    {
      id: 'health-mrna-vaccines',
      topic: 'health',
      slot: 2,
      era: 'present',
      year: 2020,
      yearLabel: '2020',
      title: 'mRNA vaccines',
      tagline: 'A new kind of vaccine, ready within a year of a new virus.',
      story:
        'In December 2020, less than a year after the new coronavirus was identified, the first mRNA vaccines were authorised for emergency use. In the United Kingdom, Margaret Keenan received the first injection outside a trial on 8 December. The vaccines carry instructions that teach cells to make a harmless piece of the virus. Decades of work by Katalin Karikó and Drew Weissman made it possible, and earned them the 2023 Nobel Prize in Physiology or Medicine.',
      facts: [
        { label: 'First injection outside a trial (UK)', value: '8 December 2020' },
        { label: 'US emergency authorisation of the first mRNA vaccine', value: '11 December 2020' },
        { label: 'Nobel Prize in Physiology or Medicine', value: '2023' },
      ],
      sourceNote:
        'UK Department of Health and Social Care, December 2020; US FDA, December 2020; Nobel Prize press release, 2023',
      ifErased: 'Without it, the pandemic lasts far longer, and the world reopens years later than it did.',
      art: {
        alt: 'A coiled ribbon of light, a single strand of mRNA, threading through a small glowing capsule and unwinding into a row of tiny luminous spikes.',
      },
      ripple: { health: -26, society: -14, culture: -9, sports: -8 },
      rippleNotes: {
        health: 'Without mRNA vaccines, many more people die or live with long illness before other vaccines arrive.',
        society: 'Without mRNA vaccines, schools, offices and borders stay closed for years longer.',
        culture: 'Without mRNA vaccines, theatres, cinemas and concert halls stay dark far longer.',
        sports: 'Without mRNA vaccines, stadiums stay empty and the big competitions are postponed again and again.',
      },
    },
    {
      id: 'health-malaria-vaccine',
      topic: 'health',
      slot: 3,
      era: 'present',
      year: 2021,
      yearLabel: '2021',
      title: 'The first malaria vaccine',
      tagline: 'After decades of research, a vaccine for children at risk.',
      story:
        'On 6 October 2021 the World Health Organization recommended the RTS,S malaria vaccine for children in areas where the disease is common. The decision followed a pilot programme in Ghana, Kenya and Malawi that began in 2019. Malaria, spread by mosquitoes, still kills mostly young children in sub-Saharan Africa. A second vaccine, R21, followed with a WHO recommendation in 2023, and both are now rolling out in more countries.',
      facts: [
        { label: 'WHO recommendation of RTS,S', value: '6 October 2021' },
        { label: 'Pilot countries from 2019', value: 'Ghana, Kenya, Malawi' },
        { label: 'Estimated malaria deaths worldwide, 2022', value: '608,000' },
      ],
      sourceNote: 'WHO, malaria vaccine recommendation, October 2021; WHO, World malaria report 2023',
      ifErased:
        "Without it, malaria keeps filling children's wards, and no vaccine joins bed nets and medicine in the fight.",
      art: {
        alt: 'A small glowing mosquito frozen inside a glass dome, a thin shield of light closing around a child-sized stool beside it.',
      },
      ripple: { health: -15, society: -10, culture: -4 },
      rippleNotes: {
        health: 'Without a malaria vaccine, many more children die each year and health systems stay stretched thin.',
        society: 'Without a malaria vaccine, families lose school days, income and children to a preventable disease.',
        culture: 'Without a malaria vaccine, whole regions stay harder to visit, to study in and to share stories from.',
      },
    },
  ],
  future: {
    headline: 'In 2046 the diseases that once defined whole generations have become rare or treatable.',
    summary:
      'The traveller saw clinics that vaccinate first and treat later, and a health system that learns faster than the viruses do. Despite some terrible events along the way, medicine had found a smart way to keep pace with new threats. Fiction, but it is built from the four exhibits you just walked past.',
    baseline: 80,
    milestones: [
      {
        id: 'health-2046-cervical-cancer-rare',
        title: 'Cervical cancer is a rare diagnosis',
        witnessed:
          'Young people in most countries are vaccinated at school, and cervical cancer is rare enough that doctors remember each case.',
        dependsOn: [
          {
            itemId: 'health-hpv-vaccine',
            effect: 'lost',
            yours:
              'Without the vaccine this never happens. Cervical cancer stays common and every clinic runs on screening alone.',
          },
          {
            itemId: 'technology-deep-learning',
            effect: 'diminished',
            yours:
              'Without deep learning, screening images are still read by hand, so the clinics that check the unvaccinated are slower and fewer.',
          },
        ],
      },
      {
        id: 'health-2046-gene-clinics',
        title: 'One-time cures for inherited disease',
        witnessed:
          "A clinic in a regional hospital repairs a child's faulty gene in a single visit, and families no longer plan their lives around transfusions.",
        dependsOn: [
          {
            itemId: 'health-crispr',
            effect: 'lost',
            yours:
              'Without gene editing these cures are never developed. Inherited blood diseases are managed for life instead.',
          },
          {
            itemId: 'technology-alphafold',
            effect: 'delayed',
            yours: 'Without AlphaFold, designing the molecules that edit and deliver genes takes decades longer.',
          },
          {
            itemId: 'health-mrna-vaccines',
            effect: 'delayed',
            yours: 'Without mRNA vaccines, the delivery methods that carry editors into cells arrive many years later.',
          },
        ],
      },
      {
        id: 'health-2046-malaria-quiet-wards',
        title: 'Quiet malaria wards',
        witnessed:
          "In many African towns the children's ward is no longer full in the rainy season, and a health worker records the day's vaccinations on a phone.",
        dependsOn: [
          {
            itemId: 'health-malaria-vaccine',
            effect: 'diminished',
            yours: 'Without the vaccine, bed nets and medicine hold the line but the wards still fill every season.',
          },
          {
            itemId: 'technology-smartphone',
            effect: 'delayed',
            yours:
              'Without the smartphone, rural clinics reach their patients and supply chains by paper and radio for decades longer.',
          },
          {
            itemId: 'society-mobile-money',
            effect: 'diminished',
            yours: 'Without mobile money, paying health workers and funding rural clinics stays slow and uncertain.',
          },
        ],
      },
    ],
    silverLinings: [
      {
        itemId: 'technology-smartphone',
        title: 'Quieter minds',
        yours:
          'Without the smartphone, people spend fewer hours on screens, sleep a little better and carry less constant worry. It does not replace what the pocket clinic would have done.',
      },
    ],
    verdicts: {
      better:
        'Your 2046 keeps its health gains and finds a few more, so people there live longer and better than the traveller found.',
      same: 'Your 2046 looks much like the one the traveller saw: vaccinated, treated and, mostly, well.',
      worse: 'Your 2046 falls short in health: diseases that were fading return and treatments arrive years too late.',
      collapsed: 'Your 2046 is unrecognisable in health: old diseases are back and new ones find no defence.',
    },
  },
};
