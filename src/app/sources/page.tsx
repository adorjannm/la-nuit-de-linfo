import type { Metadata } from 'next';
import Link from 'next/link';
import { ROUTES } from '@/domain/constants';
import { TOPICS } from '@/features/tour/content';

export const metadata: Metadata = { title: 'Sources' };

const ROOMS = Object.values(TOPICS);

export default function Page() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <h1 className="font-serif text-4xl">Sources</h1>
      <p className="mt-4 text-lg">
        Each of the museum&apos;s seven rooms shows four real achievements from 2006 to 2026. This
        page lists all of them, room by room, with the source each exhibit relies on.
      </p>
      <p className="mt-4">
        <strong>Both 2046s are fiction.</strong> The 2046 on record and the 2046 you made are
        imagined by the museum to show what a decision can cost; neither is a forecast.
      </p>

      {ROOMS.map((room) => (
        <section key={room.id} aria-labelledby={`room-${room.id}`} className="mt-12">
          <h2 id={`room-${room.id}`} className="font-serif text-2xl">
            {room.name}
          </h2>
          <ul className="mt-3">
            {room.items.map((item) => (
              <li key={item.id} id={item.id} className="border-t border-line py-4">
                <p className="font-semibold">
                  {item.yearLabel} · {item.title}
                </p>
                <p className="mt-1 text-sm">{item.sourceNote}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <nav aria-label="Related" className="mt-16">
        <ul className="flex flex-wrap gap-4 underline underline-offset-4">
          <li>
            <Link href={ROUTES.credits}>Credits</Link>
          </li>
          <li>
            <Link href={ROUTES.entrance}>Back to the museum</Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}
