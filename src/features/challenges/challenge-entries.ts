/**
 * Jury entry points for the five partner challenges (D1), rendered by `/challenges/`.
 *
 * Team Mekk & Co. is registered for all five challenges (confirmed on issue #10; registration is
 * closed). The page says where each deliverable is. It never claims compliance or submission.
 *
 * Each workstream updates only its own entry below, once its deliverable is on `main`:
 * - each of `demos` is an exported page of this site (optionally `#an-element`), never a planned one;
 * - `evidenceUrl` is `mainBlobUrl(path)` for a file that exists on `main`;
 * - `status` becomes 'ready' only when the entry links a demo or a write-up.
 * `challenge-entries.test.ts` checks these rules, so the page never shows a dead link.
 */

/** Stable challenge IDs, in display order. */
export const CHALLENGE_IDS = [
  'mascot',
  'ctrl-alt-lab',
  'bug-dans-la-matrice',
  'greenskill',
  'data-detective',
] as const;

export type ChallengeId = (typeof CHALLENGE_IDS)[number];

/** 'ready': linked deliverables are on `main`. 'in-progress': not merged yet, so nothing is linked. */
export type ChallengeStatus = 'ready' | 'in-progress';

export const CHALLENGE_STATUS_LABEL: Record<ChallengeStatus, string> = {
  ready: 'Ready to review',
  'in-progress': 'In progress',
};

export interface ChallengeDemo {
  /** Route of this site, e.g. `ROUTES.dataDetective`. */
  href: string;
  /** Visible link text. Names the feature so the link makes sense on its own. */
  label: string;
}

export interface ChallengeEntry {
  id: ChallengeId;
  /** Official title in the challenge catalogue. */
  officialName: string;
  /** Set when the title is French, so screen readers switch voice; English titles omit it. */
  officialNameLang?: 'fr';
  /** The partner's brief on nuitdelinfo.com. */
  briefUrl: string;
  /** Our deliverable, in a few words. */
  feature: string;
  /** What the jury can see or try, in plain English. No spoilers and no compliance claims. */
  demonstrates: string;
  /** Where to try it on this site, in the order a juror should follow. Empty if not a page yet. */
  demos: readonly ChallengeDemo[];
  /** Jury write-up on GitHub `main`, or null until it is merged. */
  evidenceUrl: string | null;
  status: ChallengeStatus;
  /** Short status detail shown under the label, e.g. what is not linked yet and why. */
  statusNote?: string;
}

/**
 * Deep links into the 3D tour at `/` (debug parameters: `demo=1` unlocks every room, `at=` jumps).
 * They carry a query string, so they are tour links and not exported pages.
 */
export const TOUR_HREFS = {
  /** A fresh visit from the title screen: where AURA greets the visitor. */
  visit: '/',
  start: '/?demo=1',
  audit: '/?demo=1&at=hall:audit',
  device: '/?demo=1&at=planet:item-0',
} as const;

/** Repository that hosts the jury write-ups. */
export const REPOSITORY_URL = 'https://github.com/adorjannm/la-nuit-de-linfo';

/**
 * GitHub URL of a repository file on `main`, optionally with a heading anchor.
 * @example mainBlobUrl('docs/challenges/mascot.md')
 * @example mainBlobUrl('README.md#jury-entry-points')
 */
export function mainBlobUrl(pathWithAnchor: string): string {
  return `${REPOSITORY_URL}/blob/main/${pathWithAnchor}`;
}

// Faire revenir une mascotte d'antan: AURA (D4, #6).
const mascot: ChallengeEntry = {
  id: 'mascot',
  officialName: 'Faire revenir une mascotte d’antan',
  officialNameLang: 'fr',
  briefUrl: 'https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a',
  feature: 'AURA, the holographic curator on every page',
  demonstrates:
    'AURA welcomes you, points you to the atrium to choose your next gallery when you complete ' +
    'one and explains how to free credits when the Council refuses an allocation. You decide how ' +
    'often AURA speaks: Silent, Discreet or Guided. Guided also introduces each gallery. This ' +
    'browser remembers your choice. AURA works with the keyboard, uses no sound and respects ' +
    'reduced motion.',
  demos: [{ href: TOUR_HREFS.visit, label: 'Meet AURA in the 3D tour' }],
  evidenceUrl: mainBlobUrl('docs/challenges/mascot.md'),
  status: 'ready',
};

// Ctrl+Alt+Lab: GAIA-46 (D5, #7; brief alignment #48). The Planet gallery shows a card that leads
// to the sensor page; the jury notes map the brief's scoring grid to the evidence.
const ctrlAltLab: ChallengeEntry = {
  id: 'ctrl-alt-lab',
  officialName: 'Ctrl+Alt+Lab',
  briefUrl: 'https://www.nuitdelinfo.com/defis/01a21de8-b424-7777-ba0f-f255a4769b1a',
  feature: 'GAIA-46, a simulated street sensor',
  demonstrates:
    'A fictional sensor from 2046, reached from The Planet gallery, that tracks heat, humidity ' +
    'and fine particles in a city square. Its clearly simulated readings follow a compressed ' +
    'summer day on live charts: a temperature cycle, humidity that falls as the air warms and ' +
    'rush-hour peaks of fine particles. A test button pushes the temperature over an ' +
    'illustrative threshold at once, and the page raises an alert.',
  demos: [{ href: TOUR_HREFS.device, label: 'Open the GAIA-46 sensor in the Planet room' }],
  evidenceUrl: mainBlobUrl('docs/challenges/ctrl-alt-lab.md'),
  status: 'ready',
};

// Bug dans la matrice: anomalies hidden in the museum (D6, #41). No spoilers on this page: the
// write-up linked here is for the jury to read after judging.
const bugDansLaMatrice: ChallengeEntry = {
  id: 'bug-dans-la-matrice',
  officialName: 'Bug dans la matrice',
  officialNameLang: 'fr',
  briefUrl: 'https://www.nuitdelinfo.com/defis/01a1d3ab-7a58-72c4-8e3b-b460b18865f6',
  feature: 'Glitches for visitors to find in the 3D museum',
  demonstrates:
    'Inconsistencies are hidden inside the 3D museum itself, small and close to the colours of ' +
    'each room. Walk the tour and look. The linked jury document gives away every answer: ' +
    'spoiler warning, read it only after you have looked for them yourself.',
  demos: [{ href: TOUR_HREFS.start, label: 'Walk the tour and look for the glitches' }],
  evidenceUrl: mainBlobUrl('docs/challenges/glitch-in-the-matrix.md'),
  status: 'ready',
};

// GreenSkill: a Claude skill in `.claude/skills/greenskill-analyser/`, not part of the website
// (D1, #22, PR #47). Figures from the measured Council run in docs/challenges/greenskill.md.
const greenskill: ChallengeEntry = {
  id: 'greenskill',
  officialName: 'GreenSkill',
  briefUrl: 'https://www.nuitdelinfo.com/defis/01a21f23-42c9-7c60-89c8-11ec0c8b6ee4',
  feature: 'greenskill-analyser, a Claude skill in our GitHub repository',
  demonstrates:
    'Called with /greenskill-analyser, or picked up from a request in French or English, the ' +
    'skill has Claude find code in the museum that wastes CPU, memory, storage, network or ' +
    'download size, fix the most valuable case and measure before and after with the same ' +
    'command. On the Council page it cut renders per credit click from 20 to 5 and main-thread ' +
    'script time by 29% (median of 9 runs). It runs in Claude Code, not in the website.',
  demos: [],
  evidenceUrl: mainBlobUrl('docs/challenges/greenskill.md'),
  status: 'ready',
};

// Data Detective (D5, #18, #35): the check starts from the figure The Planet displays and opens
// the Scientific Evidence Inspector. Details in docs/challenges/data-detective.md.
const dataDetective: ChallengeEntry = {
  id: 'data-detective',
  officialName: 'Data Detective',
  briefUrl: 'https://www.nuitdelinfo.com/defis/01a22d88-5efb-7525-a26f-c1dae37cd544',
  feature: 'The audit desk in the Hall of Tomorrow, which checks the 2046 index the steles show',
  demonstrates:
    'The Hall of Tomorrow shows the visitor’s 2046 index per topic. The audit desk rebuilds that ' +
    'number from its inputs, flags an inconsistent copy and a duplicated entry, and compares the ' +
    'figure as shown with the corrected one. Accept the correction or flag the figure for ' +
    'verification, with a reason. Each decision is kept in an audit log with its time. The jury ' +
    'link opens the desk with every room already decided.',
  demos: [{ href: TOUR_HREFS.audit, label: 'Open the audit desk in the Hall of Tomorrow' }],
  evidenceUrl: mainBlobUrl('docs/challenges/data-detective.md'),
  status: 'ready',
};

/** Every partner challenge, in `CHALLENGE_IDS` order. */
export const CHALLENGE_ENTRIES: readonly ChallengeEntry[] = [
  mascot,
  ctrlAltLab,
  bugDansLaMatrice,
  greenskill,
  dataDetective,
];
