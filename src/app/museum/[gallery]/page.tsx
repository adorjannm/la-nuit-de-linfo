import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RoutePlaceholder } from '@/components/route-placeholder';
import { beyondEarthGallery } from '@/content/galleries/beyond-earth';
import { essentialsGallery } from '@/content/galleries/essentials';
import { humanBodyGallery } from '@/content/galleries/human-body';
import { humanMindGallery } from '@/content/galleries/human-mind';
import { livingTogetherGallery } from '@/content/galleries/living-together';
import { planetGallery } from '@/content/galleries/planet';
import { GALLERY_IDS } from '@/domain/constants';
import { isGalleryId } from '@/domain/guards';
import type { Gallery, GalleryId } from '@/domain/types';
import { GalleryShell } from '@/features/gallery/gallery-shell';

// Exactly the six galleries are exported; any other ID is a 404.
export const dynamicParams = false;

// Reviewed gallery content (D5/D6). A gallery without content yet renders a placeholder.
const GALLERIES: Partial<Record<GalleryId, Gallery>> = {
  planet: planetGallery,
  'human-body': humanBodyGallery,
  'human-mind': humanMindGallery,
  'beyond-earth': beyondEarthGallery,
  'living-together': livingTogetherGallery,
  essentials: essentialsGallery,
};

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
  if (content) return <GalleryShell gallery={content} />;

  return (
    <RoutePlaceholder
      title={`Gallery: ${gallery}`}
      owner="D3 (shell) · D5/D6 (content)"
      purpose="Past, present and future stations, then the decision chamber."
    />
  );
}
