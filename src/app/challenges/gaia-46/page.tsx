import type { Metadata } from 'next';
import Link from 'next/link';
import { ROUTES } from '@/domain/constants';
import { GaiaMonitor } from '@/features/challenges/gaia/gaia-monitor';

export const metadata: Metadata = { title: 'GAIA-46 — Simulated city sensor' };

export default function Page() {
  return (
    <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
      <p className="text-sm uppercase tracking-widest text-forest">Ctrl+Alt+Lab · The Planet</p>
      <h1 className="mt-2 font-serif text-4xl">GAIA-46, the city that measures itself</h1>
      <p className="mt-4 max-w-2xl text-lg">
        In 2046, small sensors on lamp posts track the air of every street. GAIA-46 is a
        fictional one: watch its simulated temperature, fine-particle and humidity readings, then
        trigger a heatwave test to see how the alert works.
      </p>
      <div className="mt-10">
        <GaiaMonitor />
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
