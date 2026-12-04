import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonClasses } from '@/components/ui/button';
import { ROUTES } from '@/domain/constants';

export const metadata: Metadata = { title: 'About' };

// TODO(integration): add the team's names and roles once the team agrees on how to be credited.
export default function AboutPage() {
  return (
    <main id="main" className="w-full flex-1">
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <h1 className="text-5xl sm:text-6xl">About the museum</h1>
        <p className="leading-relaxed mt-6 text-xl text-ink-soft">
          MUSEUM 2046 is a virtual museum of science and society. It was built by a team of seven
          during La Nuit de l&apos;Info 2026, in a single night.
        </p>

        <div className="leading-relaxed mt-12 space-y-10 text-lg">
          <section aria-labelledby="about-visit">
            <h2 id="about-visit" className="text-3xl">
              Twenty years back, twenty years ahead
            </h2>
            <p className="mt-3">
              Six galleries cover energy, medicine, artificial intelligence, space, society and
              food. Each one shows breakthroughs from 2006 to 2025 and where that work stands in
              2026, with what each gave us and what it cost. After the six galleries, the Decision
              Chamber lets you erase one moment from each timeline. When you confirm, the Hall of
              Tomorrow shows the 2046 those erasures made, reveals the original future AURA comes
              from, and a letter from 2046 sums it up.
            </p>
          </section>

          <section aria-labelledby="about-real">
            <h2 id="about-real" className="text-3xl">
              What is real and what is imagined
            </h2>
            <p className="mt-3">
              Past and present exhibits are based on the published sources listed for each one.
              Every 2046 text is labelled as a possible scenario, not a prediction: it describes
              one future that could follow from the moments you kept and the ones you erased. AURA, the curator who greets you, follows a written
              script and is not a live artificial intelligence.
            </p>
            <p className="mt-3">
              <Link href={ROUTES.sources} className="text-link">
                Read the sources and how the scenarios are made
              </Link>
            </p>
          </section>

          <section aria-labelledby="about-data">
            <h2 id="about-data" className="text-3xl">
              Your visit stays with you
            </h2>
            <p className="mt-3">
              There are no accounts. Your progress and choices are kept only in this
              browser, so you can leave and come back where you were.{' '}
              <Link href={ROUTES.privacy} className="text-link">
                Privacy
              </Link>
            </p>
          </section>

          <section aria-labelledby="about-open">
            <h2 id="about-open" className="text-3xl">
              Open by design
            </h2>
            <p className="mt-3">
              The museum&apos;s code is released under the MIT license. Typefaces and any other
              third-party media keep their own open licenses, and each is credited with its author
              and source.{' '}
              <Link href={ROUTES.credits} className="text-link">
                Credits
              </Link>
            </p>
          </section>
        </div>

        <div className="mt-14 flex flex-wrap gap-4">
          <Link href={ROUTES.entrance} className={buttonClasses('primary')}>
            Go to the entrance
          </Link>
          <Link href={ROUTES.challenges} className={buttonClasses('secondary')}>
            Partner challenges
          </Link>
        </div>
      </div>
    </main>
  );
}
