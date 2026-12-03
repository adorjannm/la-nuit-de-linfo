'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** Navigation link that marks the current page with `aria-current` (trailing-slash safe). */
export function NavLink({
  href,
  children,
  className = '',
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const normalize = (path: string) => (path.endsWith('/') ? path : `${path}/`);
  const current = pathname !== null && normalize(pathname) === normalize(href);
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`underline-offset-4 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-brass aria-[current=page]:decoration-2 ${className}`}
    >
      {children}
    </Link>
  );
}
