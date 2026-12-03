import Link from 'next/link';
import { StorageNotice } from '@/components/ui/storage-notice';
import { ROUTES } from '@/domain/constants';
import { FACADE, FRIEZE, Portico } from '@/features/entrance/portico';
import { VisitPanel } from '@/features/entrance/visit-panel';

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

const STEPS = [
  {
    title: 'Walk the six galleries',
    body: 'Each one starts with a breakthrough from 2006 to 2025, shows where that work stands in 2026, then opens onto three possible versions of 2046. Energy, medicine, artificial intelligence, space, society and food.',
  },
  {
    title: 'Choose and invest',
    body: 'In every gallery, pick the strategy you believe in and decide how many of your 100 credits it receives. You can rebalance in the Council at any time.',
  },
  {
    title: 'Enter the Hall of Tomorrow',
    body: 'Once all six galleries are complete, the Hall opens on the world your choices describe, and a letter from 2046 is waiting for you.',
  },
] as const;

export default function EntrancePage() {
  return (
    <main id="main" className="surface-night flex-1">
      <header className="night-sky relative overflow-hidden pt-[clamp(1.5rem,7vh,4.5rem)]">
        {/*
          The facade keeps its drawing's aspect ratio so the inscription lines up with the frieze.
          Below 36rem it stays 36rem wide and crops its outer columns instead of shrinking.
        */}
        <div
          className="@container relative left-1/2 -translate-x-1/2"
          style={{
            width: `max(36rem, min(100%, 78rem, calc(62svh * ${FACADE.width / FACADE.height})))`,
            aspectRatio: `${FACADE.width} / ${FACADE.height}`,
          }}
        >
          <Portico className="absolute inset-0 h-full w-full" />
          <div
            className="absolute flex items-center justify-center"
            style={{
              left: pct(FRIEZE.x, FACADE.width),
              width: pct(FRIEZE.w, FACADE.width),
              top: pct(FRIEZE.y, FACADE.height),
              height: pct(FRIEZE.h, FACADE.height),
            }}
          >
            <h1 className="inscription carved floodlight text-[4.3cqi]">MUSEUM 2046</h1>
          </div>
        </div>
      </header>

      <section aria-label="Your visit" className="px-5 pb-16 pt-4 sm:px-8">
        <p className="text-center text-xl leading-relaxed text-ink-soft sm:text-2xl">
          Twenty years back, twenty years ahead.
        </p>
        <div className="mx-auto mt-10 flex max-w-md flex-col gap-6">
          <VisitPanel />
          <StorageNotice />
        </div>
      </section>

      <section aria-labelledby="story-heading" className="border-t border-rule bg-surface-sunken">
        <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
          <h2 id="story-heading" className="text-3xl sm:text-4xl">
            How the visit works
          </h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-5 md:flex-col md:gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full border border-highlight font-serif text-xl text-highlight lining-nums"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-2xl">{step.title}</h3>
                  <p className="leading-relaxed mt-2 max-w-[38ch] text-lg text-ink-soft">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-12 max-w-[70ch] text-ink-soft">
            The 2046 rooms are imagined scenarios, not predictions.{' '}
            <Link href={ROUTES.sources} className="text-link">
              How the scenarios are made
            </Link>
            . Your visit is saved only in this browser.{' '}
            <Link href={ROUTES.privacy} className="text-link">
              Privacy
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
