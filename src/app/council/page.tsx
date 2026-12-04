import type { Metadata } from 'next';
import { DecisionChamber } from '@/features/decision/decision-chamber';

export const metadata: Metadata = { title: 'Decision Chamber' };

export default function DecisionChamberPage() {
  return (
    <main id="main" className="surface-night w-full flex-1 px-5 py-14 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <DecisionChamber />
      </div>
    </main>
  );
}
