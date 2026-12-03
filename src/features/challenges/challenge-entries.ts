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
import { ROUTES } from '@/domain/constants';
import { ARCHIVE_INTAKE_HREF } from '@/features/challenges/evidence/intake-record';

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
  demos: [{ href: ROUTES.entrance, label: 'Meet AURA at the entrance' }],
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
  demos: [{ href: ROUTES.gaia46, label: 'Open the GAIA-46 sensor' }],
  evidenceUrl: mainBlobUrl('docs/challenges/ctrl-alt-lab.md'),
  status: 'ready',
};

// Bug dans la matrice: anomalies hidden in the museum (D6, #41). No spoilers on this page: the
// write-up is for the jury to read after judging. Once merged, `demos` gets ROUTES.archive
// ("The traveler’s field notes"), `evidenceUrl` gets mainBlobUrl('README.md#bug-dans-la-matrice')
// and `status` becomes 'ready'.
const bugDansLaMatrice: ChallengeEntry = {
  id: 'bug-dans-la-matrice',
  officialName: 'Bug dans la matrice',
  officialNameLang: 'fr',
  briefUrl: 'https://www.nuitdelinfo.com/defis/01a1d3ab-7a58-72c4-8e3b-b460b18865f6',
  feature: 'Anomalies for visitors to find in the museum',
  demonstrates:
    'Small inconsistencies to be woven into the museum, with clues that reward careful ' +
    'observation. No spoilers here.',
  demos: [],
  evidenceUrl: null,
  status: 'in-progress',
  statusNote:
    'Not in the museum yet. When it is, this entry will link where to start and our write-up ' +
    'for the jury.',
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
  feature: 'A figure on display in The Planet, checked in the Scientific Evidence Inspector',
  demonstrates:
    'The Planet gallery displays a synthetic archive intake record. Its “Inspect this figure” ' +
    'link opens the inspector, which shows the data and the calculation, flags a duplicated row ' +
    'and compares 71.4% as reported with 60.0% corrected. Accept the correction or flag the ' +
    'figure for verification, with a reason. The gallery then shows the figure in use, with ' +
    'your decision, its time and your reason.',
  demos: [
    { href: ARCHIVE_INTAKE_HREF, label: 'See the Data Detective figure in The Planet' },
    { href: ROUTES.dataDetective, label: 'Open the Data Detective inspector' },
  ],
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
