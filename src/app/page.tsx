import Link from 'next/link';
import { SiteFooter } from '@/components/navigation/site-footer';
import { StorageNotice } from '@/components/ui/storage-notice';
import { ROUTES } from '@/domain/constants';
import { Portico } from '@/features/entrance/portico';
import { VisitPanel } from '@/features/entrance/visit-panel';

const textLink = 'text-charcoal underline decoration-line underline-offset-4 hover:decoration-charcoal';

export default function EntrancePage() {
  return (
    <>
      <main id="main" className="flex-1">
        <header>
          {/* Attic and frieze: the museum name is carved into the facade. */}
          <div className="bg-limestone px-5 pb-6 pt-10 text-center sm:pb-8 sm:pt-12">
            <h1 className="inscription text-[clamp(1.9rem,min(8vw,12vh),6rem)] text-charcoal">
              MUSEUM 2046
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-ink-muted sm:text-xl">
              Twenty years back, twenty years ahead.
            </p>
          </div>
          <div aria-hidden="true" className="h-2.5 bg-stone" />
          <div aria-hidden="true" className="h-1 bg-line" />
          <Portico className="block h-[clamp(150px,24vh,240px)] w-full sm:h-[clamp(160px,25vh,300px)]" />
        </header>

        <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-10 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-20">
          <div className="flex flex-col gap-6 lg:col-start-2 lg:row-start-1">
            <VisitPanel />
            <StorageNotice />
          </div>

          <section
            aria-labelledby="story-heading"
            className="max-w-[62ch] lg:col-start-1 lg:row-start-1"
          >
            <h2 id="story-heading" className="text-3xl">
              How the visit works
            </h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed">
              <p>
                Each gallery begins with a breakthrough from 2006 to 2025, shows where that work
                stands in 2026, then opens onto three possible versions of 2046. Six galleries
                cover energy, medicine, artificial intelligence, space, society and food.
              </p>
              <p>
                You have 100 credits to invest across them. In each gallery, choose one strategy
                and decide how much to fund it. When all six are complete, the Hall of Tomorrow
                shows the world your choices describe, and a letter from 2046 is waiting for you.
              </p>
            </div>
            <p className="mt-6 text-ink-muted">
              The 2046 rooms are imagined scenarios, not predictions.{' '}
              <Link href={ROUTES.sources} className={textLink}>
                How the scenarios are made
              </Link>
              . Your visit is saved only in this browser.{' '}
              <Link href={ROUTES.privacy} className={textLink}>
                Privacy
              </Link>
              .
            </p>
          </section>

        </div>
      </main>
      <SiteFooter />
    </>
  );
}
