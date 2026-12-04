import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/button';
import { StorageNotice } from '@/components/ui/storage-notice';
import { AtriumOverview } from '@/features/atrium/atrium-overview';
import { FloorPlan } from '@/features/atrium/floor-plan';

export const metadata: Metadata = { title: 'Atrium' };

export default function AtriumPage() {
  return (
    <main id="main" className="surface-night flex-1">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <h1 className="text-5xl sm:text-6xl">Atrium</h1>
        <p className="leading-relaxed mt-3 max-w-[60ch] text-xl text-ink-soft">
          Six galleries open off this hall. Visit them in any order.
        </p>
        <StorageNotice className="mt-6 max-w-[60ch]" />
        <ButtonLink href="/museum/ferencvaros/" variant="secondary" className="mt-5">
          Explore Ferencváros
        </ButtonLink>
        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <FloorPlan />
          </div>
          <AtriumOverview />
        </div>
      </div>
    </main>
  );
}
