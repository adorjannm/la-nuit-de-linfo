'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ROUTES } from '@/domain/constants';
import { NavLink } from './nav-link';

const LINKS = [
  { href: ROUTES.museum, label: 'Atrium' },
  { href: ROUTES.council, label: 'Decision Chamber' },
  { href: ROUTES.future, label: 'Hall of Tomorrow' },
] as const;

/**
 * Museum header on every page except the entrance, whose facade carries the name itself.
 * Rendered once in the root layout, so feature pages must not add their own.
 */
export function SiteHeader() {
  const pathname = usePathname();
  if (pathname === null || pathname === ROUTES.entrance) return null;

  return (
    <header className="surface-night border-b border-rule print:hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 py-3 sm:px-8">
        <Link
          href={ROUTES.entrance}
          className="inscription flex min-h-11 items-center text-[0.95rem] text-ink hover:text-lamp"
        >
          MUSEUM 2046
        </Link>
        <nav aria-label="Main">
          <ul className="signage -mx-2 flex flex-wrap text-[0.95rem]">
            {LINKS.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href}>{link.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
