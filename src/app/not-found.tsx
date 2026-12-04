import Link from 'next/link';
import { ROUTES } from '@/domain/constants';

export default function NotFound() {
  return (
    <main id="main" className="surface-night w-full flex-1">
      <div className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
        <h1 className="text-5xl">This room does not exist</h1>
        <p className="leading-relaxed mt-5 text-xl text-ink-soft">
          The page you asked for is not part of the museum.
        </p>
        <p className="mt-8">
          <Link href={ROUTES.entrance} className="text-link text-lg">
            Return to the entrance
          </Link>
        </p>
      </div>
    </main>
  );
}
