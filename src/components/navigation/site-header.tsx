'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ROUTES } from '@/domain/constants';

/**
 * Museum header on every page except the entrance, whose facade carries the name itself. The
 * visit is walked through the rooms' doorways, so the header carries only the way home.
 * Rendered once in the root layout, so feature pages must not add their own.
 */
export function SiteHeader() {
  const pathname = usePathname();
  if (pathname === null || pathname === ROUTES.entrance) return null;

  return (
    <header className="surface-night border-b border-rule print:hidden">
      <div className="mx-auto flex w-full max-w-6xl items-center px-5 py-3 sm:px-8">
        <Link
          href={ROUTES.entrance}
          className="inscription flex min-h-11 items-center text-[0.95rem] text-ink hover:text-lamp"
        >
          MUSEUM 2046
        </Link>
      </div>
    </header>
  );
}
