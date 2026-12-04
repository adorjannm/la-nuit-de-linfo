import type { Metadata } from 'next';
import Link from 'next/link';
import { assets } from '@/content/assets';
import { sortAssetCredits } from '@/content/credits';
import { ROUTES } from '@/domain/constants';

export const metadata: Metadata = { title: 'Credits' };

const credits = sortAssetCredits(Object.values(assets));

const KIND_LABEL = {
  image: 'Image',
  model: '3D model',
  texture: 'Texture',
  font: 'Font',
  audio: 'Audio',
} as const;

export default function Page() {
  return (
    <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
      <p className="text-sm uppercase tracking-widest text-forest">Archive · credits</p>
      <h1 className="mt-2 font-serif text-4xl">Credits</h1>
      <p className="mt-4 max-w-2xl text-lg">
        MUSEUM 2046 uses only media that we are allowed to reuse. This page lists every
        third-party image, model, texture, font or sound in the museum, with its author, original
        source, licence and any changes we made.
      </p>

      <section aria-labelledby="media" className="mt-12">
        <h2 id="media" className="font-serif text-2xl">
          Third-party media
        </h2>
        {credits.length === 0 ? (
          <div className="mt-4 rounded-[3px] border border-line p-5">
            <p className="font-semibold">No third-party media is used yet.</p>
            <p className="mt-2">
              Everything you currently see in the museum, including the interface, the rooms and
              the drawings, was made by the team. When an openly licensed image, model, texture,
              font or sound is added, it will be listed here with full attribution.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Third-party media with author, source, licence and modifications
              </caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="py-2 pr-4">Asset</th>
                  <th scope="col" className="py-2 pr-4">Author</th>
                  <th scope="col" className="py-2 pr-4">Source</th>
                  <th scope="col" className="py-2 pr-4">Licence</th>
                  <th scope="col" className="py-2">Modifications</th>
                </tr>
              </thead>
              <tbody>
                {credits.map((a) => (
                  <tr key={a.id} id={`asset-${a.id}`} className="border-b border-line/60 align-top">
                    <th scope="row" className="py-3 pr-4 font-normal">
                      <span className="font-semibold">{a.title}</span>
                      <span className="block text-ink-muted">
                        {KIND_LABEL[a.kind]} · <code>{a.path}</code>
                      </span>
                    </th>
                    <td className="py-3 pr-4">{a.author}</td>
                    <td className="py-3 pr-4">
                      <a href={a.sourceUrl} rel="noopener noreferrer" className="underline underline-offset-4">
                        Original source<span className="sr-only"> of {a.title}</span>
                      </a>
                    </td>
                    <td className="py-3 pr-4">
                      {a.licenseUrl ? (
                        <a href={a.licenseUrl} rel="noopener noreferrer" className="underline underline-offset-4">
                          {a.license}
                        </a>
                      ) : (
                        a.license
                      )}
                    </td>
                    <td className="py-3">{a.modifications?.trim() ? a.modifications : 'None'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="code" className="mt-12">
        <h2 id="code" className="font-serif text-2xl">
          Code
        </h2>
        <p className="mt-4">
          The museum&apos;s original code is released under the MIT licence. Open-source libraries
          (such as Next.js, React and three.js) keep their own licences, which ship with each
          package.
        </p>
      </section>

      <nav aria-label="Related" className="mt-16">
        <ul className="flex flex-wrap gap-4 underline underline-offset-4">
          <li>
            <Link href={ROUTES.sources}>Scientific sources</Link>
          </li>
          <li>
            <Link href={ROUTES.entrance}>Back to the entrance</Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}
