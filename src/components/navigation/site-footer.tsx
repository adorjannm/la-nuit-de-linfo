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

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-stone">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm text-ink-muted sm:px-8">
        <p>A project for La Nuit de l&apos;Info 2026.</p>
        <nav aria-label="Museum information">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href} className="text-charcoal">
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
