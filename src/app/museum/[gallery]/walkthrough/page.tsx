import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RoutePlaceholder } from '@/components/route-placeholder';
import { GALLERIES } from '@/content/galleries';
import { isGalleryId } from '@/domain/guards';
import { GalleryWalkthrough } from '@/features/walkthrough/gallery-walkthrough';
import { ROOM_IDS } from '@/features/walkthrough/room-order';

// Every gallery with reviewed content has a room; other IDs are a 404 until their content lands.
export const dynamicParams = false;

export function generateStaticParams() {
  return ROOM_IDS.map((gallery) => ({ gallery }));
}

export async function generateMetadata({
  params,
}: PageProps<'/museum/[gallery]/walkthrough'>): Promise<Metadata> {
  const { gallery } = await params;
  const content = isGalleryId(gallery) ? GALLERIES[gallery] : undefined;
  return content
    ? { title: `${content.title} room`, description: `Walk through the ${content.title} room in 3D.` }
    : { title: 'Gallery room' };
}

export default async function GalleryWalkthroughPage({ params }: PageProps<'/museum/[gallery]/walkthrough'>) {
  const { gallery } = await params;
  if (!isGalleryId(gallery)) notFound();

  const content = GALLERIES[gallery];
  if (content) return <GalleryWalkthrough gallery={content} />;

  return (
    <RoutePlaceholder
      title={`Gallery room: ${gallery}`}
      owner="D4 (room) · D5/D6 (content)"
      purpose="The 3D room opens once this gallery's exhibits are reviewed."
    />
  );
}
