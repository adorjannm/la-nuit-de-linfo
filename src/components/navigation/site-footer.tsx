'use client';

import { usePathname } from 'next/navigation';
import { ROUTES } from '@/domain/constants';
import { NavLink } from './nav-link';

const LINKS = [
  { href: ROUTES.about, label: 'About' },
  { href: ROUTES.sources, label: 'Sources and method' },
  { href: ROUTES.credits, label: 'Credits' },
  { href: ROUTES.privacy, label: 'Privacy' },
  { href: ROUTES.challenges, label: 'Challenges' },
  { href: ROUTES.archive, label: 'Field notes' },
] as const;

/** Rendered once in the root layout, on every page except the 3D tour, which fills the viewport. */
export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === '/') return null;
  return (
    <footer className="surface-night mt-auto border-t border-rule print:hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-5 text-sm sm:px-8">
        <p className="text-ink-soft">Made overnight for La Nuit de l&apos;Info 2026.</p>
        <nav aria-label="Museum information">
          <ul className="-mx-2 flex flex-wrap">
            {LINKS.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href}>{link.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
