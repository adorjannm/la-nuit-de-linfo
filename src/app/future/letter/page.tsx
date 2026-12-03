import type { Metadata } from 'next';
import { LetterFrom2046 } from '@/features/future/letter-from-2046';

export const metadata: Metadata = { title: 'Letter from 2046' };

export default function LetterPage() {
  return (
    <main
      id="main"
      className="w-full flex-1 bg-[radial-gradient(ellipse_at_top,_#fffdf7_0%,_var(--museum-ivory)_55%,_#ece3d2_100%)] px-6 py-16 print:bg-none print:bg-white print:p-0"
    >
      <div className="mx-auto max-w-6xl">
        <LetterFrom2046 />
      </div>
    </main>
  );
}
