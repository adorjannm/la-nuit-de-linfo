import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { ROUTES } from '@/domain/constants';

/**
 * Temporary page body for routes whose feature has not landed yet. Each owner replaces its
 * route's use of this component; delete this file once no route imports it (before release).
 *
 * Visitors see the page's purpose as its lead, never scaffold details: the owner line only
 * renders in development.
 */
export function RoutePlaceholder({
  title,
  owner,
  purpose,
  children,
}: {
  title: string;
  owner: string;
  purpose: string;
  children?: ReactNode;
}) {
  const ownerNote =
    process.env.NODE_ENV === 'development' ? (
      <p className="mt-10 border-t border-rule pt-4 text-sm text-ink-soft">
        In development, owner {owner}. Replace this placeholder before release.
      </p>
    ) : null;

  return (
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 py-16 sm:px-8 sm:py-20">
      <h1 className="text-5xl">{title}</h1>
      <p className="leading-relaxed mt-5 text-xl text-ink-soft">{purpose}</p>
      {children}
      <div className="mt-10 flex flex-wrap gap-4">
        <Link href={ROUTES.entrance} className={buttonClasses('primary')}>
          Back to the entrance
        </Link>
      </div>
      {ownerNote}
    </main>
  );
}
