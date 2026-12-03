#!/usr/bin/env node
/**
 * GreenSkill: JavaScript that a statically exported route asks the browser to load.
 *
 * For each route it reads the exported HTML (`<out>/<route>/index.html`, or `<out>/<route>.html`),
 * collects the `<script src>` files it references, and sums their size on disk (raw) and
 * gzip-compressed with Node's default level (an approximation of transfer size: real servers
 * choose their own compression). `nomodule` scripts are listed apart because modern browsers
 * skip them. Chunks fetched later (dynamic imports, client navigation) are not included.
 * Deterministic for a given build, so one run is enough; rebuild before comparing.
 *
 * Usage:
 *   node route-js-bytes.mjs [--out out] [--json] <route> [<route> ...]
 *   node route-js-bytes.mjs --out out / /council/ /museum/
 *
 * Measurement tooling only: never imported by application code.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const args = process.argv.slice(2);
let outDir = 'out';
let asJson = false;
const routes = [];
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === '--out') outDir = args[(i += 1)];
  else if (arg === '--json') asJson = true;
  else if (arg === '--help' || arg === '-h') {
    console.log('Usage: node route-js-bytes.mjs [--out out] [--json] <route> [<route> ...]');
    process.exit(0);
  } else routes.push(arg);
}
if (routes.length === 0) routes.push('/');

function htmlPath(route) {
  const clean = route.replace(/^\/+|\/+$/g, '');
  const candidates = clean
    ? [join(outDir, clean, 'index.html'), join(outDir, `${clean}.html`)]
    : [join(outDir, 'index.html')];
  return candidates.find((file) => existsSync(file));
}

const SCRIPT_TAG = /<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi;

function measure(route) {
  const file = htmlPath(route);
  if (!file) return { route, error: `no exported HTML for ${route} in ${outDir}` };
  const html = readFileSync(file);
  const seen = new Set();
  const result = {
    route,
    html: file,
    htmlBytes: html.length,
    scripts: 0,
    rawBytes: 0,
    gzipBytes: 0,
    nomoduleScripts: 0,
    nomoduleRawBytes: 0,
    external: [],
  };
  for (const match of html.toString('utf8').matchAll(SCRIPT_TAG)) {
    const [tag, src] = match;
    if (seen.has(src)) continue;
    seen.add(src);
    if (!src.startsWith('/')) {
      result.external.push(src);
      continue;
    }
    const path = join(outDir, decodeURIComponent(src.split(/[?#]/)[0]));
    if (!existsSync(path)) {
      result.external.push(`${src} (missing in ${outDir})`);
      continue;
    }
    const bytes = readFileSync(path);
    if (/\bnomodule\b/i.test(tag)) {
      result.nomoduleScripts += 1;
      result.nomoduleRawBytes += bytes.length;
    } else {
      result.scripts += 1;
      result.rawBytes += bytes.length;
      result.gzipBytes += gzipSync(bytes).length;
    }
  }
  return result;
}

const results = routes.map(measure);
if (asJson) {
  console.log(JSON.stringify(results, null, 2));
} else {
  console.log('route\tscripts\traw bytes\tgzip bytes\thtml bytes\tnomodule (skipped)');
  for (const r of results) {
    if (r.error) console.log(`${r.route}\t${r.error}`);
    else
      console.log(
        `${r.route}\t${r.scripts}\t${r.rawBytes}\t${r.gzipBytes}\t${r.htmlBytes}\t${r.nomoduleScripts} (${r.nomoduleRawBytes} B)`,
      );
  }
}
if (results.some((r) => r.error)) process.exitCode = 1;
