import type { Metadata } from 'next';
import { SiteFooter } from '@/components/navigation/site-footer';
import { SiteHeader } from '@/components/navigation/site-header';
import { ChallengeCard } from '@/features/challenges/challenge-card';
import { CHALLENGE_ENTRIES } from '@/features/challenges/challenge-entries';

export const metadata: Metadata = {
  title: 'Challenges',
  description:
    'Jury entry points for the five La Nuit de l’Info 2026 partner challenges: where to try each ' +
    'feature of MUSEUM 2046, our notes for the jury and the official briefs.',
};

/**
 * Jury hub (D1): one entry per partner challenge. Entries live in `challenge-entries.ts`, where
 * each workstream updates its own; this page only lays them out.
 */
export default function ChallengesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <p className="text-sm uppercase tracking-widest text-forest">
          La Nuit de l’Info 2026 · Jury entry points
        </p>
        <h1 className="mt-2 text-4xl sm:text-5xl">Partner challenges</h1>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-muted">
          Team Mekk &amp; Co. registered MUSEUM 2046 for five partner challenges. Each entry names
          our feature and links the official brief. Where they are ready, it also shows where to
          try the feature and links our notes for the jury.
        </p>
        <ul className="mt-10">
          {CHALLENGE_ENTRIES.map((entry, index) => (
            <li key={entry.id}>
              <ChallengeCard entry={entry} number={index + 1} />
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
