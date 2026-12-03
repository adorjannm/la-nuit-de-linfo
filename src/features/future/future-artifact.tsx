import Link from 'next/link';
import { galleryRoute } from '@/domain/constants';
import { getAlternativeFutures } from '@/domain/decisions';
import type { Outcome } from '@/domain/types';
import { galleryTitle, HALL_GALLERIES, strategyLabel, TIER_LABELS, TIER_LEVEL } from './gallery-registry';

/** One personalized future artifact: chosen path, investment scale and its trade-offs. */
export function FutureArtifact({ outcome }: { outcome: Outcome }) {
  const { galleryId, scenario, tier, investment, description } = outcome;
  const gallery = HALL_GALLERIES[galleryId];
  const accent = gallery?.theme.accent ?? 'var(--museum-forest)';
  const tradeoff = gallery?.dilemma.options.find((o) => o.id === scenario.strategyId)?.tradeoff;
  const level = TIER_LEVEL[tier];
  const headingId = `artifact-${galleryId}`;
  const alternatives = gallery ? getAlternativeFutures(gallery, outcome) : [];

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col overflow-hidden rounded-t-[999px] border border-rule bg-surface-raised shadow-[0_1.5rem_2.5rem_-2rem_rgb(122_92_26/0.5)]"
    >
      <div
        aria-hidden="true"
        className="flex h-28 items-end justify-center pb-4"
        style={{ background: `linear-gradient(180deg, ${accent}22, ${accent}55)` }}
      >
        <span className="font-serif text-4xl" style={{ color: accent }}>
          {scenario.strategyId.toUpperCase()}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="signage text-sm" style={{ color: accent }}>
          {galleryTitle(galleryId)}
        </p>
        <h3 id={headingId} className="font-serif text-2xl leading-tight">
          {scenario.exhibit.title}
        </h3>
        <p className="w-fit rounded-full border border-rule-strong px-2.5 py-0.5 text-xs text-ink-soft">
          Possible 2046 scenario — not a prediction
        </p>

        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="text-ink-soft">Path</dt>
          <dd>{strategyLabel(galleryId, scenario.strategyId)}</dd>
          <dt className="text-ink-soft">Investment</dt>
          <dd className="flex items-center gap-2">
            <span>
              {investment} credits · {TIER_LABELS[tier]}
            </span>
            <span aria-hidden="true" className="flex gap-0.5">
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  className="h-2 w-2 rounded-full border"
                  style={{
                    borderColor: accent,
                    background: step <= level ? accent : 'transparent',
                  }}
                />
              ))}
            </span>
          </dd>
        </dl>

        <p className="leading-relaxed text-base">{description}</p>

        {tradeoff ? (
          <p className="text-sm text-ink-soft">
            <span className="font-semibold text-ink">Trade-off: </span>
            {tradeoff}
          </p>
        ) : null}
        <p className="text-sm text-ink-soft">
          <span className="font-semibold text-ink">Remaining challenge: </span>
          {scenario.remainingChallenge}
        </p>

        <details className="group rounded border border-charcoal/10 bg-ivory/60 px-3 py-2 text-sm">
          <summary className="cursor-pointer font-medium marker:text-brass">
            How this future came about
          </summary>
          <div className="mt-2 space-y-2 text-charcoal/85">
            <p>{scenario.exhibit.summary}</p>
            <p>
              <span className="font-semibold">Foundations: </span>
              {scenario.foundations}
            </p>
            <p>
              <span className="font-semibold">What made it possible: </span>
              {scenario.enablingConditions}
            </p>
          </div>
        </details>

        {alternatives.length > 0 ? (
          <details className="rounded border border-charcoal/10 bg-ivory/60 px-3 py-2 text-sm">
            <summary className="cursor-pointer font-medium marker:text-brass">
              Paths not taken, with the same credits
            </summary>
            <ul className="mt-2 space-y-2">
              {alternatives.map((alternative) => (
                <li key={alternative.strategyId}>
                  <p className="font-semibold">
                    {alternative.strategyId.toUpperCase()} ·{' '}
                    {strategyLabel(galleryId, alternative.strategyId)}
                  </p>
                  <p className="text-charcoal/85">{alternative.description}</p>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-charcoal/60">
              To choose another path, revisit the gallery and confirm a different strategy.
            </p>
          </details>
        ) : null}

        <Link
          href={galleryRoute(galleryId)}
          className="text-link mt-auto pt-2 text-sm font-medium"
        >
          Revisit {galleryTitle(galleryId)}
        </Link>
      </div>
    </article>
  );
}
