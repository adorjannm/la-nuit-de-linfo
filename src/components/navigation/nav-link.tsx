'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * Navigation link that marks the current page with `aria-current` (trailing-slash safe).
 * The current page carries a short lit bar beneath it, like a lamp over the door you are in.
 */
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
      className={`relative inline-flex min-h-11 items-center px-2 text-ink-soft transition-colors hover:text-ink aria-[current=page]:text-ink after:absolute after:inset-x-2 after:bottom-1.5 after:h-0.5 after:bg-transparent aria-[current=page]:after:bg-highlight ${className}`}
    >
      {children}
    </Link>
  );
}
