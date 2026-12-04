import Link from 'next/link';
import { StorageNotice } from '@/components/ui/storage-notice';
import { ROUTES } from '@/domain/constants';
import { EntranceHero } from '@/features/entrance/entrance-hero';

/** The entrance: the museum from outside. The visit continues through its doorway, room by room. */
export default function EntrancePage() {
  return (
    <main id="main" className="surface-night flex-1">
      <EntranceHero />

      <section aria-label="About your visit" className="px-5 pb-14 pt-6 sm:px-8">
        <div className="mx-auto flex max-w-2xl flex-col gap-6 text-center">
          <p className="text-ink-soft">
            Six rooms, from a breakthrough of the past twenty years to where it stands in 2026 and
            what 2046 could hold. The 2046 rooms are imagined scenarios, not predictions.{' '}
            <Link href={ROUTES.sources} className="text-link">
              How the scenarios are made
            </Link>
            . Your visit is saved only in this browser.{' '}
            <Link href={ROUTES.privacy} className="text-link">
              Privacy
            </Link>
            .
          </p>
          <StorageNotice />
        </div>
      </section>
    </main>
  );
}
