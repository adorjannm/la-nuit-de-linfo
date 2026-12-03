import type { Metadata } from 'next';
import { SiteFooter } from '@/components/navigation/site-footer';
import { SiteHeader } from '@/components/navigation/site-header';
import { StorageNotice } from '@/components/ui/storage-notice';
import { AtriumOverview } from '@/features/atrium/atrium-overview';
import { FloorPlan } from '@/features/atrium/floor-plan';

export const metadata: Metadata = { title: 'Atrium' };

export default function AtriumPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <h1 className="text-4xl sm:text-5xl">Atrium</h1>
        <p className="prose-serif mt-4 max-w-[60ch] text-lg text-ink-muted">
          Six galleries open off this hall. Visit them in any order; the Hall of Tomorrow opens
          once all six are complete.
        </p>
        <StorageNotice className="mt-6 max-w-[60ch]" />
        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <FloorPlan />
          </div>
          <AtriumOverview />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
