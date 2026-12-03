#!/usr/bin/env node
/**
 * GreenSkill evidence (docs/challenges/greenskill.md): how much work the Council does each time
 * a visitor moves credits. Runs against a production static export, never the dev server.
 *
 *   npm run build
 *   node scripts/measure-council.mjs --out out --port 4181 --runs 7
 *
 * Every run uses a fresh browser context (empty storage) and the Council at /council/.
 *
 * 1. Counts (deterministic). With `.claude/skills/greenskill-analyser/scripts/browser-probe.js`
 *    loaded, click "+5 credits to The Planet" `--clicks` times (default 20: 5 → 100 credits)
 *    through Playwright. Per click: React component renders, React commits, gallery rows that
 *    re-rendered, and Web Storage writes.
 * 2. Script time (noisy). In a separate context without the probe (so its own bookkeeping
 *    cannot bias the timing), a page script clicks +5 then −5 on The Planet `--iterations`
 *    times (default 400) and times the loop with performance.now(). Each click runs React's
 *    render and commit and the store's storage write in microtasks before the next click, so
 *    the loop measures main-thread JavaScript per click, without paint and without Playwright.
 *
 * Prints the environment, every run and the medians as JSON. Measurement tooling only.
 */
import { execSync } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { chromium } from '@playwright/test';

const PROBE = resolve('.claude/skills/greenskill-analyser/scripts/browser-probe.js');
const ROWS = 'section[aria-labelledby="galleries-heading"] li';
const PLUS = '+5 credits to The Planet';
const MINUS = '−5 credits from The Planet';

const options = { out: 'out', port: 4181, runs: 7, clicks: 20, iterations: 400 };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
  const key = argv[i].replace(/^--/, '');
  if (!(key in options)) throw new Error(`Unknown option ${argv[i]}`);
  options[key] = key === 'out' ? argv[(i += 1)] : Number(argv[(i += 1)]);
}
if (!existsSync(join(options.out, 'council', 'index.html'))) {
  throw new Error(`No static export in ${options.out}/. Run \`npm run build\` first.`);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

/** Minimal static file server for the export (directory URLs resolve to index.html). */
function serveStatic(root, port) {
  const base = resolve(root);
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
    let file = resolve(base, `.${path}`);
    if (file !== base && !file.startsWith(base + sep)) {
      response.writeHead(403).end();
      return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  });
  return new Promise((ready) => server.listen(port, '127.0.0.1', () => ready(server)));
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const round = (value, digits = 3) => Number(value.toFixed(digits));

async function openCouncil(browser, origin, withProbe) {
  const context = await browser.newContext();
  if (withProbe) await context.addInitScript({ path: PROBE });
  const page = await context.newPage();
  await page.goto(`${origin}/council/`);
  await page.getByRole('heading', { name: 'Your six galleries' }).waitFor();
  return { context, page };
}

/** Phase 1: deterministic counts per accepted +5 click, read through the probe. */
async function countRun(browser, origin) {
  const { context, page } = await openCouncil(browser, origin, true);
  const plus = page.getByRole('button', { name: PLUS });
  const totals = { reactRenders: 0, reactCommits: 0, rowsRerendered: 0, storageSetItem: 0 };
  for (let click = 1; click <= options.clicks; click += 1) {
    await page.evaluate(() => window.__greenskill.reset());
    await plus.click();
    await page
      .locator('#council-amount-planet')
      .filter({ hasText: new RegExp(`^${click * 5} credits$`) })
      .waitFor();
    const counts = await page.evaluate((rows) => {
      const snapshot = window.__greenskill.snapshot();
      return { ...snapshot, rowsRerendered: window.__greenskill.touched(rows) };
    }, ROWS);
    for (const key of Object.keys(totals)) totals[key] += counts[key];
  }
  await context.close();
  return Object.fromEntries(
    Object.entries(totals).map(([key, total]) => [`${key}PerClick`, round(total / options.clicks)]),
  );
}

/** Phase 2: in-page script time per click, without the probe. */
async function timeRun(browser, origin) {
  const { context, page } = await openCouncil(browser, origin, false);
  const result = await page.evaluate(
    async ({ plusLabel, minusLabel, iterations }) => {
      const button = (label) =>
        [...document.querySelectorAll('button')].find((b) => b.textContent.replace(/\s+/g, ' ').trim() === label);
      const plus = button(plusLabel);
      const minus = button(minusLabel);
      const amount = () => document.querySelector('#council-amount-planet').textContent;
      const cycle = async (count) => {
        for (let i = 0; i < count; i += 1) {
          plus.click();
          await null; // React renders and commits a discrete update in a microtask.
          minus.click();
          await null;
        }
      };
      await cycle(25); // warm-up (JIT, first-render caches)
      const start = performance.now();
      await cycle(iterations / 2);
      const elapsed = performance.now() - start;
      return { elapsed, finalAmount: amount() };
    },
    { plusLabel: PLUS, minusLabel: MINUS, iterations: options.iterations },
  );
  await context.close();
  if (!result.finalAmount.startsWith('0')) throw new Error(`Unexpected final amount: ${result.finalAmount}`);
  return { msPerClick: round(result.elapsed / options.iterations, 4) };
}

const server = await serveStatic(options.out, options.port);
const origin = `http://localhost:${options.port}`;
const browser = await chromium.launch();
try {
  const counts = [];
  const timings = [];
  for (let run = 0; run < options.runs; run += 1) {
    counts.push(await countRun(browser, origin));
    timings.push(await timeRun(browser, origin));
  }
  const summarize = (runs) =>
    Object.fromEntries(
      Object.keys(runs[0]).map((key) => {
        const values = runs.map((run) => run[key]);
        return [key, { median: round(median(values), 4), min: Math.min(...values), max: Math.max(...values) }];
      }),
    );
  const report = {
    environment: {
      commit: execSync('git rev-parse --short HEAD').toString().trim(),
      workingTreeClean: execSync('git status --porcelain').toString().trim() === '',
      os: `${os.type()} ${os.release()} (${os.arch()})`,
      cpu: os.cpus()[0]?.model,
      node: process.version,
      browser: `Chromium ${browser.version()} (Playwright, headless)`,
      export: resolve(options.out),
    },
    options,
    counts: { runs: counts, summary: summarize(counts) },
    scriptTime: { runs: timings, summary: summarize(timings) },
  };
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  server.close();
}
