import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RoutePlaceholder } from '@/components/route-placeholder';
import { GALLERIES } from '@/content/galleries';
import { GALLERY_IDS } from '@/domain/constants';
import { isGalleryId } from '@/domain/guards';
import { GalleryShell } from '@/features/gallery/gallery-shell';
import { isRoomId, roomRoute } from '@/features/walkthrough/rooms/chain';

// Exactly the six galleries are exported; any other ID is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return GALLERY_IDS.map((gallery) => ({ gallery }));
}

export async function generateMetadata({
  params,
}: PageProps<'/museum/[gallery]'>): Promise<Metadata> {
  const { gallery } = await params;
  if (!isGalleryId(gallery)) return { title: 'Gallery' };
  return { title: GALLERIES[gallery]?.title ?? `Gallery: ${gallery}` };
}

export default async function GalleryPage({ params }: PageProps<'/museum/[gallery]'>) {
  const { gallery } = await params;
  if (!isGalleryId(gallery)) notFound();

  const content = GALLERIES[gallery];
  if (content) {
    return (
      <GalleryShell
        gallery={content}
        navigationLink={isRoomId(gallery) ? { href: roomRoute(gallery), label: 'Try the 3D walkthrough' } : undefined}
      />
    );
  }

  return (
    <RoutePlaceholder
      title={`Gallery: ${gallery}`}
      owner="D3 (shell) · D5/D6 (content)"
      purpose="Past, present and future stations, then the decision chamber."
    />
  );
}
