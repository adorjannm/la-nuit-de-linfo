import type { Metadata } from 'next';
import { HallOfTomorrow } from '@/features/future/hall-of-tomorrow';

export const metadata: Metadata = { title: 'Hall of Tomorrow' };

export default function FuturePage() {
  return (
    <main
      id="main"
      className="w-full flex-1 bg-[radial-gradient(ellipse_at_top,_#fffdf7_0%,_var(--museum-ivory)_55%,_#ece3d2_100%)] px-6 py-16"
    >
      <div className="mx-auto max-w-6xl">
        <HallOfTomorrow />
      </div>
    </main>
  );
}
