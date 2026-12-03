import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { assets } from '@/content/assets';
import { renderAssetCreditsMarkdown, sortAssetCredits, validateAssetCredit } from '@/content/credits';
import type { AssetCredit } from '@/domain/types';

const publicDir = fileURLToPath(new URL('../../../public', import.meta.url));

const valid: AssetCredit = {
  id: 'marble-floor',
  path: '/assets/architecture/marble-floor.webp',
  kind: 'texture',
  title: 'Marble 01',
  author: 'Jane Doe',
  sourceUrl: 'https://example.org/textures/marble_01',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  modifications: 'Resized to 1024 px, converted to WebP',
  alt: '',
};

describe('asset registry', () => {
  const entries = Object.entries(assets);

  it.each(entries)('%s is keyed by its id and passes validation', (key, asset) => {
    expect(asset.id).toBe(key);
    expect(validateAssetCredit(asset)).toEqual([]);
  });

  it.each(entries)('%s points at a file that exists in public/', (_key, asset) => {
    expect(existsSync(`${publicDir}${asset.path}`)).toBe(true);
  });

  it('ASSET_CREDITS.md is in sync (run `npm run credits` to regenerate)', async () => {
    await expect(renderAssetCreditsMarkdown(Object.values(assets))).toMatchFileSnapshot(
      '../../../ASSET_CREDITS.md',
    );
  });
});

describe('validateAssetCredit', () => {
  it('accepts a complete CC BY entry and CC0 without a license URL', () => {
    expect(validateAssetCredit(valid)).toEqual([]);
    expect(validateAssetCredit({ ...valid, license: 'CC0 1.0', licenseUrl: undefined })).toEqual([]);
  });

  it.each(['CC BY-NC 4.0', 'CC BY-ND 4.0', 'CC BY-NC-SA 4.0', 'All rights reserved', 'Unknown', ''])(
    'rejects license %j',
    (license) => {
      expect(validateAssetCredit({ ...valid, license })).not.toEqual([]);
    },
  );

  it('requires a license URL for CC attribution licenses', () => {
    expect(validateAssetCredit({ ...valid, license: 'CC BY-SA 4.0', licenseUrl: undefined })).toHaveLength(1);
  });

  it.each<Partial<AssetCredit>>([
    { id: 'Not Stable!' },
    { path: 'https://cdn.example.org/a.webp' },
    { path: '/assets/../secrets.txt' },
    { author: '  ' },
    { title: '' },
    { sourceUrl: 'http://example.org/a' },
    { sourceUrl: 'not a url' },
    { licenseUrl: 'ftp://example.org/license' },
  ])('rejects %j', (patch) => {
    expect(validateAssetCredit({ ...valid, ...patch })).not.toEqual([]);
  });
});

describe('renderAssetCreditsMarkdown', () => {
  it('says so when nothing is registered', () => {
    expect(renderAssetCreditsMarkdown([])).toContain('No third-party assets are registered yet.');
  });

  it('renders one escaped table row per asset in path order', () => {
    const other: AssetCredit = {
      ...valid,
      id: 'aura-hum',
      path: '/assets/aura/hum.ogg',
      kind: 'audio',
      title: 'Hum | loop',
      modifications: undefined,
      sourceUrl: 'https://example.org/sound_(1)',
    };
    const md = renderAssetCreditsMarkdown([valid, other]);
    const rows = md.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Asset'));
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain('`/assets/architecture/marble-floor.webp`');
    expect(rows[1]).toContain('Hum \\| loop');
    expect(rows[1]).toContain('(https://example.org/sound_%281%29)');
    expect(rows[1]).toContain('| None |');
    expect(rows[0]).toContain('[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)');
  });

  it('is deterministic regardless of input order', () => {
    const b = { ...valid, id: 'b', path: '/assets/b.webp' };
    const a = { ...valid, id: 'a', path: '/assets/a.webp' };
    expect(renderAssetCreditsMarkdown([b, a])).toBe(renderAssetCreditsMarkdown([a, b]));
    expect(sortAssetCredits([b, a]).map((x) => x.id)).toEqual(['a', 'b']);
  });
});
