import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { ROUTES } from '@/domain/constants';
import { isGalleryId } from '@/domain/guards';
import { GALLERY_DIRECTORY } from '@/features/atrium/gallery-directory';

/**
 * Temporary page body for routes whose feature has not landed yet. Each owner replaces its
 * route's use of this component; delete this file once no route imports it (before release).
 *
 * Visitors see the page's purpose as its lead, never scaffold details: the owner line only
 * renders in development. A gallery title of the form `Gallery: <id>` shows that room, painted in its wall
 * colour, as being installed.
 */
export function RoutePlaceholder({
  title,
  owner,
  purpose,
  children,
}: {
  title: string;
  owner: string;
  purpose: string;
  children?: ReactNode;
}) {
  const galleryId = /^Gallery: (.+)$/.exec(title)?.[1];
  const room = galleryId && isGalleryId(galleryId)
    ? GALLERY_DIRECTORY.find((entry) => entry.id === galleryId)
    : undefined;
  const ownerNote =
    process.env.NODE_ENV === 'development' ? (
      <p className="mt-10 border-t border-rule pt-4 text-sm text-ink-soft">
        In development, owner {owner}. Replace this placeholder before release.
      </p>
    ) : null;

  if (room) {
    return (
      <main id="main" className="surface-room flex-1" data-gallery={room.id}>
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="signage text-highlight">{room.topic}</p>
          <h1 className="mt-3 text-[clamp(3rem,9vw,6.75rem)] leading-[1.05] tracking-[-0.03em]">
            {room.name}
          </h1>
          <p className="mt-6 max-w-[46ch] text-xl leading-relaxed text-ink-soft">
            This gallery is being installed. Its exhibits will open here as soon as their texts
            and sources have been checked.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href={ROUTES.museum} className={buttonClasses('primary')}>
              Back to the atrium
            </Link>
          </div>
          {ownerNote}
        </div>
      </main>
    );
  }

  return (
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 py-16 sm:px-8 sm:py-20">
      <h1 className="text-5xl">{title}</h1>
      <p className="leading-relaxed mt-5 text-xl text-ink-soft">{purpose}</p>
      {children}
      <div className="mt-10 flex flex-wrap gap-4">
        <Link href={ROUTES.museum} className={buttonClasses('primary')}>
          Visit the atrium
        </Link>
        <Link href={ROUTES.entrance} className={buttonClasses('secondary')}>
          Entrance
        </Link>
      </div>
      {ownerNote}
    </main>
  );
}
