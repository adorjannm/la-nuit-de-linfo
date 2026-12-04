import type { Metadata } from 'next';
import Link from 'next/link';
import { FUTURE_LABEL } from '@/content/galleries/planet';
import { sources } from '@/content/sources';
import { ROUTES, galleryRoute } from '@/domain/constants';
import { PUBLISHED_GALLERIES } from '@/features/sources/published-galleries';
import {
  OTHER_ROOM,
  buildSourceIndex,
  formatSourceDate,
  sourceAnchor,
  type SourceEntry,
} from '@/features/sources/source-index';

export const metadata: Metadata = { title: 'Sources' };

const index = buildSourceIndex(PUBLISHED_GALLERIES, sources);
const total =
  new Set(index.groups.flatMap((g) => g.entries.map((e) => e.source.id))).size + index.uncited.length;

function SourceItem({ entry, anchor }: { entry: SourceEntry; anchor: string }) {
  const { source, citedBy } = entry;
  const published = formatSourceDate(source.published);
  const accessed = formatSourceDate(source.accessed);
  return (
    <li id={anchor} className="border-t border-line py-5">
      <p className="font-semibold">
        <a href={source.url} rel="noopener noreferrer" className="underline decoration-line underline-offset-4 hover:decoration-charcoal">
          {source.title}
        </a>
      </p>
      <p className="mt-1 text-sm">
        {source.publisher}
        {published ? ` · published ${published}` : ''}
        {accessed ? ` · accessed ${accessed}` : ''}
      </p>
      {citedBy.length > 0 && (
        <p className="mt-2 text-sm text-ink-muted">
          Cited in:{' '}
          {citedBy.map((c, i) => (
            <span key={c.exhibitId}>
              {i > 0 ? '; ' : ''}
              {c.title} ({c.kind === 'fact' ? c.yearLabel : `${c.yearLabel} scenario`})
            </span>
          ))}
        </p>
      )}
    </li>
  );
}

export default function Page() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <p className="text-sm uppercase tracking-widest text-forest">Archive · references</p>
      <h1 className="mt-2 font-serif text-4xl">Sources</h1>
      <p className="mt-4 text-lg">
        Every fact in MUSEUM 2046 comes from a public scientific or institutional source. This
        page lists them all, room by room, with the exhibits that rely on each one.
      </p>

      <section aria-labelledby="method" className="mt-12">
        <h2 id="method" className="font-serif text-2xl">
          Facts and scenarios
        </h2>
        <div className="mt-4 space-y-4">
          <p>
            <strong>Past and present exhibits are facts.</strong> They state only what the cited
            sources say. Every figure was checked against the original report or official page,
            preferring primary sources such as the IPCC, the IEA, IRENA and FAO. Each source
            records the date it was last checked. When sources use different years or methods,
            the exhibit says so.
          </p>
          <p>
            <strong>2046 exhibits are scenarios, not predictions.</strong> Each one begins with
            the label <q>{FUTURE_LABEL}</q>. A scenario starts from documented foundations, such as
            a measured trend or an international goal, and then imagines what could follow if
            certain conditions were met. Its sources support those foundations, not the
            imagined future itself.
          </p>
          <p>
            <strong>Your 2046 is fictional.</strong> Erasing moments in the Decision Chamber and
            the futures in the Hall of Tomorrow are a game. They show trade-offs and do not
            forecast what would really have happened.
          </p>
          <p>
            <strong>Challenge data is synthetic.</strong> The Data Detective dataset and the
            GAIA-46 sensor readings are invented for demonstration and are labelled as such
            where they appear.
          </p>
        </div>
      </section>

      <section aria-labelledby="references" className="mt-12">
        <h2 id="references" className="font-serif text-2xl">
          References by room
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          {total} {total === 1 ? 'source' : 'sources'} across {index.groups.length}{' '}
          {index.groups.length === 1 ? 'room' : 'rooms'} so far. Rooms whose content is still
          being verified will appear here when it is published.
        </p>
        {index.groups.map((group) => (
          <section key={group.galleryId} aria-labelledby={`room-${group.galleryId}`} className="mt-8">
            <h3 id={`room-${group.galleryId}`} className="font-serif text-xl">
              <Link href={galleryRoute(group.galleryId)} className="underline decoration-line underline-offset-4 hover:decoration-charcoal">
                {group.galleryTitle}
              </Link>
            </h3>
            <ul className="mt-3">
              {group.entries.map((entry) => (
                <SourceItem
                  key={entry.source.id}
                  entry={entry}
                  anchor={sourceAnchor(group.galleryId, entry.source.id)}
                />
              ))}
            </ul>
          </section>
        ))}
        {index.uncited.length > 0 && (
          <section aria-labelledby={`room-${OTHER_ROOM}`} className="mt-8">
            <h3 id={`room-${OTHER_ROOM}`} className="font-serif text-xl">
              Other references
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              Sources for rooms that are not yet open in this list.
            </p>
            <ul className="mt-3">
              {index.uncited.map((source) => (
                <SourceItem
                  key={source.id}
                  entry={{ source, citedBy: [] }}
                  anchor={sourceAnchor(OTHER_ROOM, source.id)}
                />
              ))}
            </ul>
          </section>
        )}
      </section>

      <nav aria-label="Related" className="mt-16">
        <ul className="flex flex-wrap gap-4 underline underline-offset-4">
          <li>
            <Link href={ROUTES.credits}>Media credits</Link>
          </li>
          <li>
            <Link href={ROUTES.museum}>Back to the museum</Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}
