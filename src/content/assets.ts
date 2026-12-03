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
  'font-brygada-1918': {
    id: 'font-brygada-1918',
    path: '/assets/fonts/brygada-1918-latin-wght-normal.woff2',
    kind: 'font',
    title: 'Brygada 1918 (variable, roman and italic)',
    author: 'The Brygada 1918 Project Authors (https://github.com/kosmynkab/Brygada-1918)',
    sourceUrl: 'https://www.npmjs.com/package/@fontsource-variable/brygada-1918/v/5.3.0',
    license: 'SIL Open Font License 1.1',
    licenseUrl: 'https://scripts.sil.org/OFL',
    modifications:
      'None. Latin subset WOFF2 files as published by Fontsource 5.3.0; the italic is brygada-1918-latin-wght-italic.woff2. License text shipped as OFL-brygada-1918.txt.',
    alt: '',
  },
  'font-archivo': {
    id: 'font-archivo',
    path: '/assets/fonts/archivo-latin-wdth-wght-normal.woff2',
    kind: 'font',
    title: 'Archivo (variable width and weight)',
    author: 'The Archivo Project Authors, Omnibus-Type (https://github.com/Omnibus-Type/Archivo)',
    sourceUrl: 'https://www.npmjs.com/package/@fontsource-variable/archivo/v/5.3.0',
    license: 'SIL Open Font License 1.1',
    licenseUrl: 'https://scripts.sil.org/OFL',
    modifications:
      'Renamed from archivo-latin-standard-normal.woff2 (Fontsource 5.3.0 Latin subset); file contents unchanged. License text shipped as OFL-archivo.txt.',
    alt: '',
  },
};
