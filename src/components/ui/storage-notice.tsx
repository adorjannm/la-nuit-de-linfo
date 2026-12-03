'use client';

import { selectStorageAvailable, useVisitorStore } from '@/state/visitor-store';
import { useIsHydrated } from '@/state/hydration';

/** Shown when the browser refuses local storage: the visit still works, but only in this tab. */
export function StorageNotice({ className = '' }: { className?: string }) {
  const hydrated = useIsHydrated();
  const storageAvailable = useVisitorStore(selectStorageAvailable);
  if (!hydrated || storageAvailable) return null;
  return (
    <p
      role="status"
      className={`border-l-4 border-brass bg-limestone px-4 py-3 text-sm text-charcoal ${className}`}
    >
      This browser is blocking storage, so your progress will be lost when you close or reload
      this tab.
    </p>
  );
}
