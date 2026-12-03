import Link from 'next/link';
import { ROUTES } from '@/domain/constants';
import { NavLink } from './nav-link';

/** Slim museum header for non-immersive pages (atrium, council, info pages). */
export function SiteHeader() {
  return (
    <header className="border-b border-stone">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-4 sm:px-8">
        <Link href={ROUTES.entrance} className="inscription text-lg text-charcoal">
          MUSEUM 2046
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <li>
              <NavLink href={ROUTES.museum}>Atrium</NavLink>
            </li>
            <li>
              <NavLink href={ROUTES.council}>Council</NavLink>
            </li>
            <li>
              <NavLink href={ROUTES.future}>Hall of Tomorrow</NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
