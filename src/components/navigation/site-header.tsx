'use client';

import { usePathname } from 'next/navigation';
import { ROUTES } from '@/domain/constants';
import { NavLink } from './nav-link';

/**
 * Header of the information pages (sources, credits, privacy, challenges). The 3D tour at `/`
 * fills the viewport and carries the museum's name itself, so nothing is rendered there.
 */
export function SiteHeader() {
  const pathname = usePathname();
  if (pathname === null || pathname === ROUTES.entrance) return null;

  return (
    <header className="surface-night border-b border-rule print:hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 py-3 sm:px-8">
        <p className="inscription flex min-h-11 items-center text-[0.95rem] text-ink">MUSEUM 2046</p>
        <nav aria-label="Main" className="signage -mx-2 text-[0.95rem]">
          <NavLink href={ROUTES.entrance}>Back to the museum</NavLink>
        </nav>
      </div>
    </header>
  );
}
