import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ROUTES, galleryRoute } from '@/domain/constants';
import {
  CHALLENGE_ENTRIES,
  CHALLENGE_IDS,
  REPOSITORY_URL,
  TOUR_HREFS,
  mainBlobUrl,
} from './challenge-entries';

// `/challenges/` must never show a dead link. Every linked file and route has to exist in this
// tree, which is `main` once the change is merged.

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const BLOB_PREFIX = `${REPOSITORY_URL}/blob/main/`;
const BRIEF_URL = /^https:\/\/www\.nuitdelinfo\.com\/defis\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** A site path with the export's trailing slash, optionally pointing at an element ID. */
const SITE_PATH = /^\/(?:[a-z0-9-]+\/)*(?:#[a-z0-9-]+)?$/;
/** The 3D tour's debug deep link: the root page with `demo` and `at` parameters only. */
const TOUR_LINK = /^\/\?demo=1(?:&at=[a-z]+:[a-z0-9-]+)?$/;

/**
 * Whether a site path (fragment ignored) is an exported page: a static `page.tsx`, or one of the
 * galleries that the dynamic `museum/[gallery]` route exports.
 */
function isSitePage(href: string): boolean {
  const [pathname] = href.split('#');
  if (existsSync(join(ROOT, 'src/app', pathname, 'page.tsx'))) return true;
  // The older site's gallery pages are gone: only the static pages above are exported.
  return false;
}

/** GitHub's heading anchor: lowercase, punctuation dropped, each space turned into a hyphen. */
function headingAnchor(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

/** Anchors of a Markdown file's ATX headings. `#` lines inside fenced code are not headings. */
function anchorsOf(markdown: string): string[] {
  const prose = markdown.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '');
  return [...prose.matchAll(/^#{1,6}\s+(.+?)(?:\s+#+)?\s*$/gm)].map((match) =>
    headingAnchor(match[1]),
  );
}

describe('CHALLENGE_ENTRIES', () => {
  it('lists each registered challenge once, in display order', () => {
    expect(CHALLENGE_ENTRIES.map((entry) => entry.id)).toEqual([...CHALLENGE_IDS]);
  });

  it('links every brief to the official challenge catalogue', () => {
    for (const { id, briefUrl } of CHALLENGE_ENTRIES) {
      expect(briefUrl, id).toMatch(BRIEF_URL);
    }
    expect(new Set(CHALLENGE_ENTRIES.map((entry) => entry.briefUrl)).size).toBe(CHALLENGE_IDS.length);
  });

  it('links only jury write-ups that exist on this branch', () => {
    for (const { id, evidenceUrl } of CHALLENGE_ENTRIES) {
      if (evidenceUrl === null) continue;
      expect(evidenceUrl.startsWith(BLOB_PREFIX), `${id} links a file on main`).toBe(true);
      const [path, anchor] = evidenceUrl.slice(BLOB_PREFIX.length).split('#');
      const file = join(ROOT, path);
      expect(existsSync(file), `${id}: ${path} exists`).toBe(true);
      if (anchor) {
        expect(anchorsOf(readFileSync(file, 'utf8')), `${id}: ${path}#${anchor}`).toContain(anchor);
      }
    }
  });

  it('links demos only to pages of this site', () => {
    for (const { id, demos } of CHALLENGE_ENTRIES) {
      for (const { href } of demos) {
        if (href.startsWith('/?')) {
          // A deep link into the 3D tour at `/`.
          expect(href, id).toMatch(TOUR_LINK);
          continue;
        }
        // Trailing slash, like every exported route (next.config.ts: trailingSlash).
        expect(href, id).toMatch(SITE_PATH);
        expect(isSitePage(href), `${id}: ${href} is an exported page`).toBe(true);
      }
    }
  });

  it('gives every demo link its own label and target', () => {
    const demos = CHALLENGE_ENTRIES.flatMap((entry) => entry.demos);
    expect(new Set(demos.map(({ label }) => label)).size).toBe(demos.length);
    expect(new Set(demos.map(({ href }) => href)).size).toBe(demos.length);
    expect(demos.every(({ label }) => label.trim().length > 0)).toBe(true);
  });

  it('calls an entry ready only when it links something, and explains every other status', () => {
    for (const entry of CHALLENGE_ENTRIES) {
      if (entry.status === 'ready') {
        expect(entry.demos.length > 0 || entry.evidenceUrl !== null, entry.id).toBe(true);
      } else {
        expect(entry.statusNote?.trim(), entry.id).toBeTruthy();
        // Not merged yet: only the official brief is linked.
        expect(entry.demos, entry.id).toEqual([]);
        expect(entry.evidenceUrl, entry.id).toBeNull();
      }
    }
  });

  it('marks only the French official names as French', () => {
    const french = CHALLENGE_ENTRIES.filter((entry) => entry.officialNameLang === 'fr');
    expect(french.map((entry) => entry.id)).toEqual(['mascot', 'bug-dans-la-matrice']);
  });

  it('points every challenge shown in the tour at its feature inside the tour', () => {
    const hrefs = (id: string) =>
      CHALLENGE_ENTRIES.find((entry) => entry.id === id)?.demos.map(({ href }) => href);
    expect(hrefs('mascot')).toEqual([TOUR_HREFS.visit]);
    expect(hrefs('ctrl-alt-lab')).toEqual([TOUR_HREFS.device]);
    expect(hrefs('data-detective')).toEqual([TOUR_HREFS.audit]);
    expect(hrefs('bug-dans-la-matrice')).toEqual([TOUR_HREFS.start]);
  });

  it('warns about spoilers wherever the Glitch in the Matrix document is linked', () => {
    const entry = CHALLENGE_ENTRIES.find(({ id }) => id === 'bug-dans-la-matrice');
    expect(entry?.evidenceUrl).toBe(mainBlobUrl('docs/challenges/glitch-in-the-matrix.md'));
    expect(entry?.demonstrates.toLowerCase()).toContain('spoiler');
  });
});

describe('mainBlobUrl', () => {
  it('points at a file on main and keeps a heading anchor', () => {
    expect(mainBlobUrl('docs/challenges/mascot.md')).toBe(
      'https://github.com/adorjannm/la-nuit-de-linfo/blob/main/docs/challenges/mascot.md',
    );
    expect(mainBlobUrl('README.md#bug-dans-la-matrice')).toBe(
      `${REPOSITORY_URL}/blob/main/README.md#bug-dans-la-matrice`,
    );
  });
});

describe('dead-link guards', () => {
  it('derive the anchors GitHub gives headings', () => {
    expect(headingAnchor('Bug dans la matrice')).toBe('bug-dans-la-matrice');
    expect(headingAnchor('Shared contracts (D1 — coordinate before changing)')).toBe(
      'shared-contracts-d1--coordinate-before-changing',
    );
  });

  it('read anchors from headings only, not from fenced code', () => {
    const markdown = [
      '# MUSEUM 2046',
      '```bash',
      '# Bug dans la matrice',
      '```',
      '## Jury entry points ##',
    ].join('\n');
    expect(anchorsOf(markdown)).toEqual(['museum-2046', 'jury-entry-points']);
  });

  it('accept the pages that exist, with or without a fragment, and reject the retired ones', () => {
    expect(isSitePage(ROUTES.entrance)).toBe(true);
    expect(isSitePage(ROUTES.gaia46)).toBe(true);
    expect(isSitePage(`${ROUTES.gaia46}#sensor`)).toBe(true);
    expect(`${ROUTES.gaia46}#sensor`).toMatch(SITE_PATH);
    // The older six-gallery site is gone: its pages are no longer valid link targets.
    expect(isSitePage(ROUTES.dataDetective)).toBe(false);
    expect(isSitePage(galleryRoute('planet'))).toBe(false);
    expect(isSitePage('/museum/mars/')).toBe(false);
    expect(isSitePage('/no-such-page/')).toBe(false);
    expect('/challenges').not.toMatch(SITE_PATH);
  });
});
