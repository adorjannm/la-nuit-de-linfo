import type { Metadata } from 'next';
import Link from 'next/link';
import { ROUTES, galleryRoute } from '@/domain/constants';
import { GaiaIdentity } from '@/features/challenges/gaia/gaia-identity';
import { GaiaMonitor } from '@/features/challenges/gaia/gaia-monitor';
import { SENSOR_ENTRY_ID } from '@/features/challenges/gaia/planet-entry';

export const metadata: Metadata = { title: 'GAIA-46 — Simulated city sensor' };

export default function Page() {
  return (
    <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
      <p className="text-sm uppercase tracking-widest text-forest">Ctrl+Alt+Lab · The Planet</p>
      <h1 className="mt-2 font-serif text-4xl">GAIA-46, the street that measures itself</h1>
      <p className="mt-4 max-w-2xl text-lg">
        In 2046, small sensors on lamp posts could track the heat and air of every street.
        GAIA-46 is a fictional one. Watch a simulated summer day pass in a few minutes, then press{' '}
        <span lang="fr">{'«\u00a0Simuler un dépassement\u00a0»'}</span> to see how it reacts when
        the street gets too hot.
      </p>
      <div className="mt-10">
        <GaiaIdentity />
      </div>
      <div className="mt-12">
        <GaiaMonitor />
      </div>
      <nav aria-label="Related" className="mt-16">
        <ul className="flex flex-wrap gap-4 underline underline-offset-4">
          <li>
            <Link href={`${galleryRoute('planet')}#${SENSOR_ENTRY_ID}`}>Back to the sensor in The Planet</Link>
          </li>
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
