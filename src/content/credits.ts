// Pure helpers over the asset registry: validation rules and the ASSET_CREDITS.md renderer.
// No React, no filesystem; safe on server and client (the credits page can reuse them).
import { isStableId } from '@/domain/guards';
import type { AssetCredit } from '@/domain/types';

const ASSET_KINDS: ReadonlySet<AssetCredit['kind']> = new Set([
  'image',
  'model',
  'texture',
  'font',
  'audio',
]);

/** Licenses the team may not ship: non-commercial, no-derivatives, unknown or reserved. */
const FORBIDDEN_LICENSE =
  /\b(?:NC|ND)\b|non-?commercial|no-?deriv|all rights reserved|unknown|proprietary/i;

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

/** Returns human-readable problems with one registry entry; empty when the entry is acceptable. */
export function validateAssetCredit(asset: AssetCredit): string[] {
  const problems: string[] = [];
  if (!isStableId(asset.id)) problems.push('id is not a stable ID');
  if (!asset.path.startsWith('/assets/') || asset.path.includes('..')) {
    problems.push('path must be a local public URL under /assets/');
  }
  if (!ASSET_KINDS.has(asset.kind)) problems.push(`unknown kind "${asset.kind}"`);
  if (!asset.title.trim()) problems.push('title is empty');
  if (!asset.author.trim()) problems.push('author is empty');
  if (!isHttpsUrl(asset.sourceUrl)) problems.push('sourceUrl must be an https URL of the exact asset page');
  if (!asset.license.trim()) problems.push('license is empty');
  if (FORBIDDEN_LICENSE.test(asset.license)) problems.push(`license "${asset.license}" is not allowed`);
  if (asset.licenseUrl !== undefined && !isHttpsUrl(asset.licenseUrl)) {
    problems.push('licenseUrl must be an https URL');
  }
  if (/^CC(?!0)/i.test(asset.license.trim()) && asset.licenseUrl === undefined) {
    problems.push('Creative Commons attribution licenses need licenseUrl');
  }
  return problems;
}

/** Registry entries in a stable order (by path, then id) for display and generated files. */
export function sortAssetCredits(assets: Iterable<AssetCredit>): AssetCredit[] {
  return [...assets].sort((a, b) => a.path.localeCompare(b.path, 'en') || a.id.localeCompare(b.id, 'en'));
}

function cell(text: string): string {
  return text.replace(/\s+/g, ' ').trim().replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
}

function link(label: string, url: string): string {
  // encodeURIComponent leaves parentheses alone, and they would end the Markdown link.
  const safeUrl = url.replace(/[()\s]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`);
  return `[${cell(label).replace(/[[\]]/g, '\\$&')}](${safeUrl})`;
}

/** Renders ASSET_CREDITS.md. Deterministic: same registry, same bytes. */
export function renderAssetCreditsMarkdown(assets: Iterable<AssetCredit>): string {
  const sorted = sortAssetCredits(assets);
  const lines = [
    '# Asset credits',
    '',
    '<!-- Generated from src/content/assets.ts by `npm run credits`. Do not edit by hand. -->',
    '',
    'Original MUSEUM 2046 code and interface geometry are MIT licensed (see [LICENSE](LICENSE)).',
    'The third-party media below keep their own licenses.',
    '',
  ];
  if (sorted.length === 0) {
    lines.push('No third-party assets are registered yet.');
  } else {
    lines.push(
      '| Asset | File | Kind | Author | Source | License | Modifications |',
      '|---|---|---|---|---|---|---|',
      ...sorted.map((a) =>
        [
          '',
          cell(a.title),
          `\`${cell(a.path)}\``,
          a.kind,
          cell(a.author),
          link('source', a.sourceUrl),
          a.licenseUrl ? link(a.license, a.licenseUrl) : cell(a.license),
          a.modifications?.trim() ? cell(a.modifications) : 'None',
          '',
        ].join(' | ').trim(),
      ),
    );
  }
  return `${lines.join('\n')}\n`;
}
