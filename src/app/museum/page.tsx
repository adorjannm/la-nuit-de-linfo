import type { Metadata } from 'next';
import Link from 'next/link';
import { RoutePlaceholder } from '@/components/route-placeholder';
import { GALLERY_IDS, galleryRoute, ROUTES } from '@/domain/constants';

export const metadata: Metadata = { title: 'Atrium' };

export default function AtriumPage() {
  return (
    <RoutePlaceholder
      title="Atrium"
      owner="D2"
      purpose="Map, progress and the Hall of Tomorrow gate."
    >
      <h2 className="mt-8 font-serif text-2xl">Galleries</h2>
      <ul className="mt-3 list-disc pl-6">
        {GALLERY_IDS.map((id) => (
          <li key={id}>
            <Link href={galleryRoute(id)} className="underline underline-offset-4">
              {id}
            </Link>
          </li>
        ))}
        <li>
          <Link href={ROUTES.future} className="underline underline-offset-4">
            Hall of Tomorrow
          </Link>
        </li>
      </ul>
    </RoutePlaceholder>
  );
}
