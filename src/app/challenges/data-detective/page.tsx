import type { Metadata } from 'next';
import Link from 'next/link';
import { ROUTES } from '@/domain/constants';
import { EvidenceInspector } from '@/features/challenges/evidence/evidence-inspector';

export const metadata: Metadata = { title: 'Scientific Evidence Inspector' };

export default function Page() {
  return (
    <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
      <p className="text-sm uppercase tracking-widest text-forest">Data Detective · Archive lab</p>
      <h1 className="mt-2 font-serif text-4xl">Scientific Evidence Inspector</h1>
      <p className="mt-4 max-w-2xl text-lg">
        Before a figure enters the museum, someone has to check it. Inspect how a city&apos;s
        renewable share was calculated, find the error, preview the correction and decide —
        with your reasons on record.
      </p>
      <div className="mt-10">
        <EvidenceInspector />
      </div>
      <nav aria-label="Related" className="mt-16">
        <ul className="flex flex-wrap gap-4 underline underline-offset-4">
          <li>
            <Link href={ROUTES.challenges}>All challenges</Link>
          </li>
          <li>
            <Link href={ROUTES.museum}>Back to the museum</Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}
