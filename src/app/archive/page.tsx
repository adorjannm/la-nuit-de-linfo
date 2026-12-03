import type { Metadata } from 'next';
import { SiteFooter } from '@/components/navigation/site-footer';
import { SiteHeader } from '@/components/navigation/site-header';
import { FieldNotes } from '@/features/challenges/archive/field-notes';

export const metadata: Metadata = { title: 'Field notes' };

/** Bug dans la matrice: the traveler's field notes (D6). Static shell; the notes hydrate on the client. */
export default function ArchivePage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <p className="text-sm uppercase tracking-[0.3em] text-brass-deep">Archive of 2046</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">The traveler’s field notes</h1>
        <p className="prose-serif mt-4 max-w-[60ch] text-lg text-ink-muted">
          These notes came back from 2046 with the archive, and the archive did not travel well.
          Four details in the museum no longer add up. When you spot one, select it where you see
          it, or write down here what you noticed. Nothing on this page changes your visit.
        </p>
        <FieldNotes />
      </main>
      <SiteFooter />
    </>
  );
}
