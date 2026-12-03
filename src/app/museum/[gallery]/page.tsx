import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RoutePlaceholder } from '@/components/route-placeholder';
import { GALLERY_IDS } from '@/domain/constants';
import { isGalleryId } from '@/domain/guards';
import { GalleryShell } from '@/features/gallery/gallery-shell';
import { planetPreview } from '@/features/gallery/planet-preview';

// Exactly the six galleries are exported; any other ID is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return GALLERY_IDS.map((gallery) => ({ gallery }));
}

export async function generateMetadata({
  params,
}: PageProps<'/museum/[gallery]'>): Promise<Metadata> {
  const { gallery } = await params;
  if (gallery === planetPreview.id) return { title: planetPreview.title };
  return { title: isGalleryId(gallery) ? `Gallery: ${gallery}` : 'Gallery' };
}

export default async function GalleryPage({ params }: PageProps<'/museum/[gallery]'>) {
  const { gallery } = await params;
  if (!isGalleryId(gallery)) notFound();

  if (gallery === planetPreview.id) return <GalleryShell gallery={planetPreview} preview />;

  return (
    <RoutePlaceholder
      title={`Gallery: ${gallery}`}
      owner="D3 (shell) · D5/D6 (content)"
      purpose="Past, present and future stations, then the decision chamber."
    />
  );
}
