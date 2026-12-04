import type { Metadata } from 'next';
import Link from 'next/link';
import { ROUTES } from '@/domain/constants';

export const metadata: Metadata = { title: 'Privacy' };

const STORED = [
  {
    key: 'museum2046:tour:v1',
    what: 'Your visit: where you are in the building, which exhibits you opened and which achievement you erased in each room, so that a refresh does not lose your place.',
  },
  {
    key: 'museum2046:tour-audit:v1',
    what: 'The audit log: the list of your decisions and the figures they produced, shown at the audit desk in the Hall of Tomorrow.',
  },
  {
    key: "The guide's preferences",
    what: "How often the museum's guide speaks, and whether you asked it to stay quiet.",
  },
] as const;

export default function Page() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <h1 className="font-serif text-4xl">Privacy</h1>
      <p className="mt-4 text-lg">
        MUSEUM 2046 keeps your visit in this browser only. Nothing is sent to a server. There are
        no accounts, no analytics and no tracking.
      </p>

      <section aria-labelledby="stored" className="mt-12">
        <h2 id="stored" className="font-serif text-2xl">
          What is stored
        </h2>
        <p className="mt-2">All of it lives in this browser&apos;s local storage:</p>
        <dl className="mt-4">
          {STORED.map((entry) => (
            <div key={entry.key} className="border-t border-line py-4">
              <dt className="font-semibold">{entry.key}</dt>
              <dd className="mt-1">{entry.what}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="erase" className="mt-12">
        <h2 id="erase" className="font-serif text-2xl">
          How to erase it
        </h2>
        <p className="mt-2">
          Restart the visit at the museum&apos;s exit, or clear this site&apos;s data in your
          browser settings. If storage is blocked, the museum still works; it forgets your visit
          when you close the page.
        </p>
      </section>

      <nav aria-label="Related" className="mt-16">
        <ul className="flex flex-wrap gap-4 underline underline-offset-4">
          <li>
            <Link href={ROUTES.sources}>Sources</Link>
          </li>
          <li>
            <Link href={ROUTES.entrance}>Back to the museum</Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}
