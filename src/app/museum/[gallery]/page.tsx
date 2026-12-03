import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RoutePlaceholder } from '@/components/route-placeholder';
import { GALLERY_IDS } from '@/domain/constants';
import { isGalleryId } from '@/domain/guards';

// Exactly the six galleries are exported; any other ID is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return GALLERY_IDS.map((gallery) => ({ gallery }));
}

export async function generateMetadata({
  params,
}: PageProps<'/museum/[gallery]'>): Promise<Metadata> {
  const { gallery } = await params;
  return { title: isGalleryId(gallery) ? `Gallery: ${gallery}` : 'Gallery' };
}

export default async function GalleryPage({ params }: PageProps<'/museum/[gallery]'>) {
  const { gallery } = await params;
  if (!isGalleryId(gallery)) notFound();

  // D3 replaces this with the client `GalleryShell` fed by `content/galleries/<id>.ts`.
  return (
    <RoutePlaceholder
      title={`Gallery: ${gallery}`}
      owner="D3 (shell) · D5/D6 (content)"
      purpose="Past, present and future stations, then the decision chamber."
    />
  );
}
