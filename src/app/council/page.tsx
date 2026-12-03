import type { Metadata } from 'next';
import { CouncilBoard } from '@/features/council/council-board';

export const metadata: Metadata = { title: 'Council' };

export default function CouncilPage() {
  return (
    <main
      id="main"
      className="w-full flex-1 bg-[radial-gradient(ellipse_at_top,_#fffdf7_0%,_var(--museum-ivory)_55%,_#ece3d2_100%)] px-6 py-16"
    >
      <div className="mx-auto max-w-6xl">
        <CouncilBoard />
      </div>
    </main>
  );
}
