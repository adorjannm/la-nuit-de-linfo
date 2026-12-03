import Link from 'next/link';
import { ROUTES } from '@/domain/constants';

export default function NotFound() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <h1 className="font-serif text-4xl">This room does not exist</h1>
      <p className="mt-4 text-lg">The page you asked for is not part of the museum.</p>
      <p className="mt-6">
        <Link href={ROUTES.museum} className="underline underline-offset-4">
          Return to the atrium
        </Link>
      </p>
    </main>
  );
}
