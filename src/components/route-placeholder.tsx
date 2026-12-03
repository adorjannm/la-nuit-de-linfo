import Link from 'next/link';
import type { ReactNode } from 'react';
import { ROUTES } from '@/domain/constants';

/**
 * Temporary scaffold page body. Each owner replaces its route's use of this component;
 * delete this file once no route imports it (before release).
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
  return (
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <p className="text-sm uppercase tracking-widest text-forest">MUSEUM 2046 · scaffold</p>
      <h1 className="mt-2 font-serif text-4xl">{title}</h1>
      <p className="mt-4 text-lg">{purpose}</p>
      <p className="mt-2 text-sm">Owner: {owner}</p>
      {children}
      <nav aria-label="Scaffold" className="mt-10">
        <ul className="flex flex-wrap gap-4 underline underline-offset-4">
          <li>
            <Link href={ROUTES.entrance}>Entrance</Link>
          </li>
          <li>
            <Link href={ROUTES.museum}>Atrium</Link>
          </li>
          <li>
            <Link href={ROUTES.council}>Council</Link>
          </li>
          <li>
            <Link href={ROUTES.privacy}>Privacy</Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}
