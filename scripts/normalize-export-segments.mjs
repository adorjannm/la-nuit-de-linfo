// Workaround for a Next.js 16.5 static-export bug on Windows.
//
// The client router prefetches segment payloads as flat files such as
// `museum/__next.museum.__PAGE__.txt`. On Windows, `next build` joins the segment path
// with backslashes and writes `museum/__next.museum/__PAGE__.txt` instead, so prefetches
// 404 when serving `out/` locally. This script flattens those directories. On Linux/macOS
// (CI, Vercel) no such directories exist and it does nothing.
// Remove once fixed upstream (see `convertSegmentPathToStaticExportFilename` in Next).
import { existsSync } from 'node:fs';
import { readdir, rename, rm } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const OUT = 'out';

async function filesUnder(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => (e.isDirectory() ? filesUnder(join(dir, e.name)) : [join(dir, e.name)])),
  );
  return nested.flat();
}

async function walk(dir) {
  let moved = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(dir, entry.name);
    if (entry.name.startsWith('__next.')) {
      for (const file of await filesUnder(full)) {
        const flat = `${entry.name}.${relative(full, file).split(sep).join('.')}`;
        await rename(file, join(dir, flat));
        moved += 1;
      }
      await rm(full, { recursive: true, force: true });
    } else {
      moved += await walk(full);
    }
  }
  return moved;
}

if (existsSync(OUT)) {
  const moved = await walk(OUT);
  if (moved > 0) console.log(`normalize-export-segments: flattened ${moved} segment file(s)`);
}
