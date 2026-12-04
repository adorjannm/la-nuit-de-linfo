import type { Station } from '@/domain/types';

interface FootballExhibit {
  title: string;
  yearLabel: string;
  summary: string;
  milestones: readonly { label: string; detail: string }[];
  sources?: readonly { label: string; href: string }[];
}

export const stationNames: Record<Station, string> = {
  past: 'Origins',
  present: 'European nights',
  future: 'Ten titles',
};

export const ferencvarosExhibits: Record<Station, FootballExhibit> = {
  past: {
    title: 'The birth of Fradi',
    yearLabel: '1899–1937',
    summary: 'A green-and-white club grew out of Budapest’s ninth district and helped shape the early years of Hungarian football.',
    milestones: [
      {
        label: '1899 · A club for Ferencváros',
        detail: 'Ferencvárosi Torna Club was founded on 3 May 1899. Ferenc Springer became its first president. The members chose green and white and adopted the motto “Erkölcs, Erő, Egyetértés” (Morality, Strength, Concord).',
      },
      {
        label: '1900–1903 · Into the national league',
        detail: 'The football section formed on 3 December 1900. It entered Hungary’s first national championship in 1901 and won its first league title in 1903.',
      },
      {
        label: '1911 · A home on Üllői út',
        detail: 'Fradi moved to its Üllői út ground in 1911. The site has been part of the club’s matchday identity ever since.',
      },
      {
        label: '1928 and 1937 · The Central European Cup',
        detail: 'Ferencváros won the Mitropa Cup twice, establishing a European reputation before the modern UEFA competitions existed.',
      },
    ],
    sources: [
      { label: 'Ferencváros club history', href: 'https://www.fradi.hu/en/club/history' },
      { label: 'Fradi Museum, 1899–1926', href: 'https://www.fradi.hu/szolgaltatasok/fradi-muzeum/fradi-muzeum-guide/1899-1926' },
    ],
  },
  present: {
    title: 'European nights',
    yearLabel: '1965–2026',
    summary: 'From a trophy in Turin to the UEFA Champions League group stage, generations of Fradi players brought European football to Budapest.',
    milestones: [
      {
        label: '1965–1967 · A European cup and a Ballon d’Or',
        detail: 'Máté Fenyvesi scored as Fradi beat Juventus 1–0 in Turin in the 1965 Inter-Cities Fairs Cup final. The Fairs Cup was a predecessor of the Europa League. In 1967, Ferencváros forward Flórián Albert won the Ballon d’Or.',
      },
      {
        label: '1975 · Another European final',
        detail: 'Ferencváros reached the European Cup Winners’ Cup final in Basel, where Dynamo Kyiv won 3–0.',
      },
      {
        label: '1995/96 and 2020/21 · Champions League football',
        detail: 'Dezső Novák led Fradi into the UEFA Champions League group stage in 1995/96, where they beat Grasshoppers and faced Ajax and Real Madrid. They returned in 2020/21 to play Barcelona, Juventus and Dynamo Kyiv.',
      },
      {
        label: '2019–2026 · Success across the club',
        detail: 'In 2019, the women’s football team secured a domestic double and the men’s water polo team won its first European Champions League title. The men’s football team won seven straight Hungarian league titles through 2024/25, then lifted its 25th Hungarian Cup in 2026.',
      },
    ],
    sources: [
      { label: 'Ferencváros football history', href: 'https://www.fradi.hu/labdarugas/ferfi-labdarugas/tortenet' },
      { label: 'Ferencváros club history', href: 'https://www.fradi.hu/en/club/history' },
      { label: 'UEFA’s Ferencváros club facts', href: 'https://www.uefa.com/uefachampionsleague/news/0277-158c9d96cd06-0d7187fd0077-1000--club-facts-ferencvaros/' },
      { label: 'Ferencváros football anniversary, 2026', href: 'https://www.fradi.hu/labdarugas/elso-csapat/hirek/126-eves-az-ftc-labdarugo-szakosztalya' },
    ],
  },
  future: {
    title: 'Ten years on top',
    yearLabel: 'Fictional future · 2037–2046',
    summary: 'In this imagined future, Mekk Úr leads Ferencváros to ten consecutive UEFA Champions League titles.',
    milestones: [
      {
        label: 'The first cup',
        detail: 'Mekk Úr builds his side around the academy and gives young players minutes in Europe. The breakthrough comes in 2036/37, when Ferencváros lift the first trophy of the run.',
      },
      {
        label: 'The tenth cup',
        detail: 'By 2045/46, a new generation of Fradi players is carrying the streak. An academy graduate captains the side in the tenth final, and all ten cups go on display back on Üllői út.',
      },
    ],
  },
};

export const fictionalTitleSeasons = Array.from({ length: 10 }, (_, index) => {
  const start = 2036 + index;
  return `${start}/${String(start + 1).slice(-2)}`;
});
