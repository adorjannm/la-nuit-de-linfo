import type { Metadata } from 'next';
import { CouncilBoard } from '@/features/council/council-board';

export const metadata: Metadata = { title: 'Council' };

export default function CouncilPage() {
  return (
    <main id="main" className="surface-night w-full flex-1 px-5 py-14 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <CouncilBoard />
      </div>
    </main>
  );
}
