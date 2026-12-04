import type { AssetCredit } from '@/domain/types';

/**
 * Registry of every third-party media file shipped in `public/assets/`, keyed by stable asset ID.
 *
 * Add an entry only after verifying the exact asset page, author, license version and
 * reuse/modification terms (TECHNICAL_SPEC.md §8). The key must equal `id`. After editing,
 * run `npm run credits` to regenerate ASSET_CREDITS.md; `npm run test` fails while it is stale
 * or while an entry is invalid (see `validateAssetCredit` in ./credits).
 *
 * Original code, interface geometry and SVG drawn by the team are not listed here.
 */
export const assets: Record<string, AssetCredit> = {
  'cormorant-garamond-medium-latin': {
    id: 'cormorant-garamond-medium-latin',
    path: '/assets/fonts/cormorant-garamond-medium-latin.woff2',
    kind: 'font',
    title: 'Cormorant Garamond Medium v4.001',
    author: 'Christian Thalmann (Catharsis Fonts) and the Cormorant Project Authors',
    sourceUrl: 'https://github.com/CatharsisFonts/Cormorant/blob/6d210fd3550b7358ca62d6ba3e354ec1ec940813/fonts/variable/CormorantGaramond%5Bwght%5D.ttf',
    license: 'SIL Open Font License 1.1',
    licenseUrl: 'https://github.com/CatharsisFonts/Cormorant/blob/6d210fd3550b7358ca62d6ba3e354ec1ec940813/OFL.txt',
    modifications: 'Instantiated weight 500, retained the source’s Latin letters, combining marks, and common characters, and converted to WOFF2 using FontTools 4.69.1.',
    alt: '',
  },
  'bricolage-grotesque-variable': {
    id: 'bricolage-grotesque-variable',
    path: '/assets/fonts/bricolage-grotesque-latin-wght-normal.woff2',
    kind: 'font',
    title: 'Bricolage Grotesque Variable 5.3.0',
    author: 'Mathieu Triay (Bricolage Grotesque Project Authors)',
    sourceUrl: 'https://www.npmjs.com/package/@fontsource-variable/bricolage-grotesque/v/5.3.0',
    license: 'SIL Open Font License 1.1',
    licenseUrl: 'https://openfontlicense.org/open-font-license-official-text/',
    modifications: 'None. Used unmodified, as packaged in the @fontsource-variable/bricolage-grotesque npm package 5.3.0. The Latin weight-axis file is kept in public/assets/fonts/ next to its licence text so the registry has a real file to point at; the tour loads the font from the package.',
    alt: '',
  },
};
