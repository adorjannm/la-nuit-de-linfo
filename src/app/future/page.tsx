import type { Metadata } from 'next';
import { HallOfTomorrow } from '@/features/future/hall-of-tomorrow';

export const metadata: Metadata = { title: 'Hall of Tomorrow' };

// Sealed, the Hall waits in the dark; once open, `.hall-open` lights it (see globals.css).
export default function FuturePage() {
  return (
    <main id="main" className="surface-night w-full flex-1 px-5 py-14 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <HallOfTomorrow />
      </div>
    </main>
  );
}
