import { ArrowUpRight, CircleCheck, CircleDashed, type LucideIcon } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import {
  CHALLENGE_STATUS_LABEL,
  type ChallengeEntry,
  type ChallengeStatus,
} from './challenge-entries';

/** A checked circle when ready, a dashed one in progress: the shape differs, not only the colour. */
const STATUS_STYLE: Record<ChallengeStatus, { Icon: LucideIcon; className: string }> = {
  ready: { Icon: CircleCheck, className: 'text-forest' },
  'in-progress': { Icon: CircleDashed, className: 'text-brass-deep' },
};

/**
 * The quiet button look without its horizontal padding, so the link text lines up with the
 * column. It keeps the 44px minimum target and the global focus ring.
 */
const OUTBOUND_LINK_CLASSES =
  'inline-flex min-h-11 items-center gap-1.5 font-medium text-charcoal underline decoration-line ' +
  'underline-offset-4 hover:decoration-charcoal';

/**
 * Link to another site, with an outward arrow. A visually hidden suffix names the challenge, so
 * screen reader link lists can tell the five entries apart. The accessible name still starts
 * with the visible label, for speech input.
 */
function OutboundLink({ href, label, entry }: { href: string; label: string; entry: ChallengeEntry }) {
  return (
    <a href={href} className={OUTBOUND_LINK_CLASSES}>
      {/* The sr-only suffix is absolutely positioned, so it is a block: accessible-name
          computation separates it with a space ("Official brief for …"). The e2e spec checks
          the exact names. */}
      <span>
        {label}
        <span className="sr-only">
          {' for '}
          <span lang={entry.officialNameLang}>{entry.officialName}</span>
        </span>
      </span>
      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
    </a>
  );
}

/**
 * One partner challenge as a museum wall label: the official name, its status in text, our
 * entry, what it shows, and only the links that exist on `main`.
 */
export function ChallengeCard({ entry, number }: { entry: ChallengeEntry; number: number }) {
  const headingId = `challenge-${entry.id}`;
  const { Icon, className: statusClass } = STATUS_STYLE[entry.status];

  return (
    <article
      aria-labelledby={headingId}
      className="grid gap-6 border-t border-stone py-8 sm:py-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12"
    >
      <div>
        {/* Catalogue number: decorative, the list already gives the position. */}
        <p aria-hidden="true" className="font-serif text-lg lining-nums tabular-nums text-brass-deep">
          {String(number).padStart(2, '0')}
        </p>
        <h2 id={headingId} lang={entry.officialNameLang} className="mt-1 text-2xl sm:text-3xl">
          {entry.officialName}
        </h2>
        <p className={`mt-3 flex items-center gap-1.5 text-sm font-medium ${statusClass}`}>
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          {CHALLENGE_STATUS_LABEL[entry.status]}
        </p>
        {entry.statusNote ? (
          <p className="mt-1 max-w-[45ch] text-sm text-ink-muted">{entry.statusNote}</p>
        ) : null}
      </div>

      <div>
        <dl className="grid gap-4">
          <div>
            <dt className="text-sm uppercase tracking-widest text-ink-muted">Our entry</dt>
            <dd className="mt-1 text-lg">{entry.feature}</dd>
          </div>
          <div>
            <dt className="text-sm uppercase tracking-widest text-ink-muted">What it shows</dt>
            <dd className="mt-1 max-w-[65ch] leading-relaxed">{entry.demonstrates}</dd>
          </div>
        </dl>
        {/* Demos get their own row above the outbound links. An ordered list, because the first
            demo is where a juror starts. */}
        <div className="mt-6 flex flex-col items-start gap-2">
          {entry.demos.length > 0 ? (
            <ol className="flex flex-wrap gap-3">
              {entry.demos.map((demo) => (
                <li key={demo.href}>
                  <ButtonLink href={demo.href} variant="secondary">
                    {demo.label}
                  </ButtonLink>
                </li>
              ))}
            </ol>
          ) : null}
          <ul className="flex flex-wrap gap-x-6">
            {entry.evidenceUrl ? (
              <li>
                <OutboundLink href={entry.evidenceUrl} label="Jury notes on GitHub" entry={entry} />
              </li>
            ) : null}
            <li>
              <OutboundLink href={entry.briefUrl} label="Official brief" entry={entry} />
            </li>
          </ul>
        </div>
      </div>
    </article>
  );
}
