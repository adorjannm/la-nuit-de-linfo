import type { Metadata } from 'next';
import { LetterFrom2046 } from '@/features/future/letter-from-2046';

export const metadata: Metadata = { title: 'Letter from 2046' };

export default function LetterPage() {
  return (
    <main
      id="main"
      className="w-full flex-1 px-5 py-14 sm:px-8 sm:py-16 print:bg-white print:p-0"
    >
      <div className="mx-auto max-w-6xl">
        <LetterFrom2046 />
      </div>
    </main>
  );
}
