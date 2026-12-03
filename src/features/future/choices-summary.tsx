import Link from 'next/link';
import { BUDGET_TOTAL, galleryRoute, ROUTES } from '@/domain/constants';
import type { Outcome } from '@/domain/types';
import { galleryTitle, strategyLabel, TIER_LABELS } from './gallery-registry';

/**
 * "Your choices at a glance": every decision behind the Hall in one table, with totals.
 * Doubles as the text alternative for the civilization chart.
 */
export function ChoicesSummary({ outcomes, spent }: { outcomes: Outcome[]; spent: number }) {
  const unspent = BUDGET_TOTAL - spent;

  return (
    <section aria-labelledby="choices-heading" className="mx-auto mt-16 max-w-4xl">
      <h2 id="choices-heading" className="text-center font-serif text-3xl">
        Your choices at a glance
      </h2>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <caption className="sr-only">
            Strategy and credits chosen for each gallery, in Hall order
          </caption>
          <thead>
            <tr className="border-b-2 border-brass/60 text-xs uppercase tracking-widest text-charcoal/60">
              <th scope="col" className="py-2 pr-4 font-medium">
                Gallery
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                Path
              </th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">
                Credits
              </th>
              <th scope="col" className="py-2 font-medium">
                Scale
              </th>
            </tr>
          </thead>
          <tbody>
            {outcomes.map((outcome) => (
              <tr key={outcome.galleryId} className="border-b border-stone">
                <th scope="row" className="py-2 pr-4 font-serif text-base font-normal">
                  <Link
                    href={galleryRoute(outcome.galleryId)}
                    className="underline-offset-4 hover:underline"
                  >
                    {galleryTitle(outcome.galleryId)}
                  </Link>
                </th>
                <td className="py-2 pr-4">
                  {outcome.scenario.strategyId.toUpperCase()} ·{' '}
                  {strategyLabel(outcome.galleryId, outcome.scenario.strategyId)}
                </td>
                <td className="py-2 pr-4 text-right tabular-nums">{outcome.investment}</td>
                <td className="py-2">{TIER_LABELS[outcome.tier]}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-medium">
              <th scope="row" colSpan={2} className="py-2 pr-4 text-right">
                Invested
              </th>
              <td className="py-2 pr-4 text-right tabular-nums">{spent}</td>
              <td className="py-2 text-charcoal/70">
                {unspent > 0 ? `${unspent} credits left unspent` : 'Every credit invested'}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-4 text-center text-sm text-charcoal/70">
        Change any line in the{' '}
        <Link href={ROUTES.council} className="underline underline-offset-4">
          Council
        </Link>{' '}
        or by revisiting a gallery: the Hall and your letter update immediately.
      </p>
    </section>
  );
}
