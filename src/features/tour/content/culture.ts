import type { TopicContent } from '../contracts';

export const culture: TopicContent = {
  id: 'culture',
  name: 'Culture',
  motto: 'Who we are',
  intro:
    'Songs, paintings, films and stones: this room holds what people make to tell each other who they are. Four moments from 2006 to 2026 changed who gets to see and hear it.',
  dilemma: 'One of these four never happened. Which one does history lose?',
  items: [
    {
      id: 'culture-streaming',
      topic: 'culture',
      slot: 0,
      era: 'past',
      year: 2008,
      yearLabel: '2008',
      title: 'Music without owning it',
      tagline: 'A catalogue in every pocket, paid for by subscription instead of by record.',
      story:
        'In October 2008 the Stockholm company Spotify opened to the public in a first group of European countries. Listeners no longer bought albums or kept files: they pressed play and the song arrived. Within fifteen years streaming became the main way the world pays for recorded music, and a teenager in any town can hear almost anything ever released. The cost is real. Listeners rent rather than own, a catalogue can vanish overnight, and many artists say that a single stream pays them very little.',
      facts: [
        { label: 'Public launch, Spotify', value: 'October 2008' },
        { label: 'Company founded in', value: 'Stockholm, 2006' },
        { label: 'Streaming share of recorded-music revenue, 2023', value: 'about two thirds' },
      ],
      sourceNote: 'IFPI, Global Music Report 2024; Spotify company history',
      ifErased:
        'Without it, listening stays tied to discs and downloads, and far fewer songs cross borders.',
      art: {
        alt: 'A turntable plinth whose vinyl record dissolves into a stream of glowing sound waves that rise into the air.',
      },
      ripple: { culture: -20, society: -6, technology: -5, sports: -4, planet: 3 },
      rippleNotes: {
        culture: 'Without streaming, music stays locked to physical shelves and local radio, and far fewer voices are heard abroad.',
        society: 'Without streaming, shared playlists, podcasts and a common soundtrack for young people never form.',
        technology: 'Without streaming, the demand that built fast mobile networks and cloud delivery grows more slowly.',
        sports: 'Without streaming, clubs and leagues lose a main way to reach fans who live far from the stadium.',
        planet: 'Without streaming, fewer data centres and networks run around the clock to serve entertainment.',
      },
    },
    {
      id: 'culture-museums-online',
      topic: 'culture',
      slot: 1,
      era: 'past',
      year: 2011,
      yearLabel: '2011',
      title: 'The world’s museums go online',
      tagline: 'Famous galleries open their walls to anyone with a screen.',
      story:
        'In February 2011 Google launched the Google Art Project with seventeen museums, among them the Uffizi in Florence, the Rijksmuseum in Amsterdam and the Van Gogh Museum. Visitors could walk the galleries through their screen and study paintings in extreme close-up. Many other institutions followed with their own digital collections. A schoolchild far from any big city could now look at a brushstroke that once required a plane ticket. The screen does not replace the room, but it widens the door.',
      facts: [
        { label: 'Launch of the Google Art Project', value: 'February 2011' },
        { label: 'Museums at launch', value: '17' },
      ],
      sourceNote: 'Google Arts & Culture, launch announcement, February 2011',
      ifErased:
        'Without it, great collections stay behind admission desks, and most people never see them.',
      art: {
        alt: 'A gilded picture frame standing alone, its inside a glowing window that shows a gallery corridor stretching away.',
      },
      ripple: { culture: -13, society: -8, technology: -4 },
      rippleNotes: {
        culture: 'Without online museums, heritage stays reachable only for those who can travel to it.',
        society: 'Without online museums, schools and curious people far from the cities lose a free window on art and history.',
        technology: 'Without online museums, high-resolution imaging and digital archives mature more slowly.',
      },
    },
    {
      id: 'culture-parasite',
      topic: 'culture',
      slot: 2,
      era: 'present',
      year: 2020,
      yearLabel: '2020',
      title: 'A film in Korean wins Best Picture',
      tagline: 'Parasite breaks the language barrier at the Academy Awards.',
      story:
        'On 9 February 2020 the South Korean film Parasite, directed by Bong Joon-ho, won the Academy Award for Best Picture. It was the first film not in English to do so. It had already won the Palme d’Or at Cannes in 2019, and on Oscar night it also took the prizes for Best Director, Original Screenplay and International Feature. Audiences who had avoided subtitles went to see a story about two families and a staircase. After that night, a film in any language could be mainstream.',
      facts: [
        { label: 'Ceremony', value: '9 February 2020' },
        { label: 'Academy Awards won', value: '4' },
        { label: 'Palme d’Or, Cannes', value: '2019' },
      ],
      sourceNote: 'Academy of Motion Picture Arts and Sciences, 92nd Academy Awards; Festival de Cannes',
      ifErased:
        'Without it, the biggest prize in cinema stays closed to stories told in other languages.',
      art: {
        alt: 'A tall golden statuette beside a staircase of light that splits in two, one flight rising and one descending into shadow.',
      },
      ripple: { culture: -10, society: -7, technology: -3 },
      rippleNotes: {
        culture: 'Without Parasite, the idea that one global audience will read subtitles arrives later.',
        society: 'Without Parasite, a conversation about class and inequality loses one of its most shared stories.',
        technology: 'Without Parasite, fewer platforms invest early in subtitling and dubbing for international films.',
      },
    },
    {
      id: 'culture-notre-dame',
      topic: 'culture',
      slot: 3,
      era: 'present',
      year: 2024,
      yearLabel: '2024',
      title: 'Notre-Dame, rebuilt with its twin',
      tagline: 'The cathedral reopens five years after the fire, guided by a digital model.',
      story:
        'On 15 April 2019 fire destroyed the spire and much of the roof of Notre-Dame de Paris. Craftspeople, architects and engineers rebuilt it, and the cathedral reopened to the public on 7 December 2024. The work was guided by documentation that included detailed laser scans of the building, made before the fire. Stone masons, carpenters and glassmakers worked from old methods and from a digital twin. Preserving a heritage site now means keeping both the building and its exact record.',
      facts: [
        { label: 'Fire', value: '15 April 2019' },
        { label: 'Reopening to the public', value: '7 December 2024' },
      ],
      sourceNote: 'Rebâtir Notre-Dame de Paris, public establishment for the cathedral’s restoration',
      ifErased:
        'Without it, the restoration lacks its precise record, and the heritage it protects is thinner and slower to repair.',
      art: {
        alt: 'A cathedral rose window made of light on a plinth, half stone and half a glowing wireframe, joined along a bright seam.',
      },
      ripple: { culture: -16, technology: -7, society: -8 },
      rippleNotes: {
        culture: 'Without Notre-Dame’s return, the world loses a symbol of repair and the template for restoring heritage.',
        technology: 'Without the digital twin, scanning and modelling of historic buildings spreads more slowly.',
        society: 'Without the reopening, a shared moment of grief and recovery never happens for a city and many visitors.',
      },
    },
  ],
  future: {
    headline: 'In 2046 every collection is within reach, and the old stones are still standing.',
    summary:
      'The traveller found museums that people visit from home and in person. Films and songs cross borders without losing their accents, and heritage is protected by craft and by careful records. Some artists still struggle to be paid.',
    baseline: 80,
    milestones: [
      {
        id: 'culture-2046-open-collections',
        title: 'Every collection open to everyone',
        witnessed:
          'Children in remote villages walk through the great museums on a phone and then plan a trip to see one painting for real.',
        dependsOn: [
          {
            itemId: 'culture-museums-online',
            effect: 'diminished',
            yours: 'Only a few museums publish their collections, and most visitors still see them through postcards.',
          },
          {
            itemId: 'culture-streaming',
            effect: 'delayed',
            yours: 'Digital culture reaches the home decades late, and museums find fewer ways to reach new audiences.',
          },
          {
            itemId: 'technology-smartphone',
            effect: 'delayed',
            yours: 'Without a screen in every pocket, open collections reach people mostly in libraries and schools.',
          },
        ],
      },
      {
        id: 'culture-2046-subtitled-evenings',
        title: 'Film evenings without a language barrier',
        witnessed:
          'Neighbours watch a film from a country they cannot find on a map, with subtitles on every screen, and talk about it over dinner.',
        dependsOn: [
          {
            itemId: 'culture-parasite',
            effect: 'diminished',
            yours: 'Foreign-language films stay in small art-house cinemas, and mainstream audiences rarely try them.',
          },
          {
            itemId: 'culture-streaming',
            effect: 'diminished',
            yours: 'Stories cross borders only through slow distribution deals, so fewer people ever see them.',
          },
          {
            itemId: 'society-billion-network',
            effect: 'delayed',
            yours: 'Without a worldwide social network, word of mouth about a film travels slowly beyond its own country.',
          },
        ],
      },
      {
        id: 'culture-2046-restored-landmarks',
        title: 'Landmarks that can always be rebuilt',
        witnessed:
          'Every protected building has a scanned twin, and when a roof is damaged, carpenters rebuild it from the record.',
        dependsOn: [
          {
            itemId: 'culture-notre-dame',
            effect: 'lost',
            yours: 'The practice of keeping a digital twin for a landmark never becomes standard, and restorations rely on drawings and memory.',
          },
          {
            itemId: 'culture-museums-online',
            effect: 'delayed',
            yours: 'The habit of publishing and sharing digital records of heritage arrives decades late.',
          },
          {
            itemId: 'technology-deep-learning',
            effect: 'diminished',
            yours: 'Software helps little in matching lost fragments or reading damage, so more work is done by hand.',
          },
        ],
      },
    ],
    verdicts: {
      better: 'Your 2046 is richer in culture than the one the traveller saw, with more voices heard and more places open.',
      same: 'Your 2046 keeps its songs, screens and landmarks, much like the one the traveller saw.',
      worse: 'Your 2046 has less to share: some collections are closed, and some stories never cross a border.',
      collapsed: 'Your 2046 has lost much of its shared culture: heritage is fragile and few people can reach it.',
    },
  },
};
