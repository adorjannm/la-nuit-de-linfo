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
export const assets: Record<string, AssetCredit> = {};
