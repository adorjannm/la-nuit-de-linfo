// Emergency workflow: screenshot a page in your own headless browser (never share a browser
// between agents). Prints console errors, then writes the PNG. View it with your image reader.
//
//   node scripts/lme-shot.mjs <url> <out.png> [flags]
//
//   --wait=2500           ms to wait before the shot (give a 3D scene 4000+)
//   --mobile              Pixel 7 portrait instead of 1280×720
//   --software            CPU rasteriser instead of the GPU (shows the tour's lite tier)
//   --full                full-page screenshot
//   --firefox | --webkit  another engine
//   --decide=first|last   tour only: decide every room (erase its first or last item) so all are reachable
//   --at=<room>:<waypoint> tour only: start the visit and jump there (after --decide)
//   --click=<selector>    click an element (after --at), e.g. --click='[data-testid="place-gate"]'
//   --stage               tour only: print the stage's data attributes (room, quality, fps) before the shot
//
//   node scripts/lme-shot.mjs "http://localhost:3101/?q=high" planet.png --decide=last --at=planet:item-0 --wait=7000
import { mkdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, devices, firefox, webkit } from '@playwright/test';

const [url, out = 'shot.png', ...flags] = process.argv.slice(2);
if (!url) {
  console.error('usage: node scripts/lme-shot.mjs <url> <out.png> [--wait=ms] [--mobile] [--full] [--firefox|--webkit] [--decide=first|last] [--at=room:waypoint] [--click=selector]');
  process.exit(2);
}
const flag = (name) => flags.includes(`--${name}`);
const option = (name) => flags.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3);
const wait = Number(option('wait') ?? 2500);
const decide = option('decide');
const at = option('at');
const click = option('click');

// The whole team shares one laptop: at most two screenshot browsers run at any moment.
// A slot is a directory in the temp folder (mkdir is atomic); stale slots expire after 90 s.
const SLOTS = 2;
const STALE_MS = 90_000;
async function acquireSlot() {
  const deadline = Date.now() + 180_000;
  while (Date.now() < deadline) {
    for (let index = 0; index < SLOTS; index++) {
      const slot = join(tmpdir(), `lme-shot-slot-${index}`);
      try {
        mkdirSync(slot);
        return slot;
      } catch {
        try {
          if (Date.now() - statSync(slot).mtimeMs > STALE_MS) rmSync(slot, { recursive: true, force: true });
        } catch {
          // Another process released or reclaimed it first.
        }
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 700 + Math.random() * 600));
  }
  return null;
}
const slot = await acquireSlot();
const releaseSlot = () => {
  if (slot) rmSync(slot, { recursive: true, force: true });
};
process.on('exit', releaseSlot);

const engine = flag('firefox') ? firefox : flag('webkit') ? webkit : chromium;
// Chromium renders on the real GPU (the tour's full quality tier, and fast). --software forces
// the CPU rasteriser, which the tour treats as its lite tier.
const gpu = ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'];
const software = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await engine.launch(engine === chromium ? { args: flag('software') ? software : gpu } : {});
const context = await browser.newContext(
  flag('mobile') ? { ...devices['Pixel 7'] } : { viewport: { width: 1280, height: 720 } },
);
const page = await context.newPage();
page.on('console', (message) => {
  if (message.type() === 'error') console.log('console.error:', message.text().slice(0, 300));
});
page.on('pageerror', (error) => console.log('pageerror:', String(error).slice(0, 300)));
try {
  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  if (decide || at) {
    await page.waitForFunction(() => window.__tourStore?.getState().hydrated === true, null, { timeout: 30_000 });
    const result = await page.evaluate(
      ({ decide, at }) => {
        if (decide) window.__tourDebug?.decideAll(decide);
        if (!at) return 'ok';
        const [room, waypoint] = at.split(':');
        return window.__tourStore.getState().teleport({ room, waypoint }) ? 'ok' : `teleport refused: ${at}`;
      },
      { decide, at },
    );
    if (result !== 'ok') console.log(result);
  }
  if (click) await page.click(click, { timeout: 10_000 });
  await page.waitForTimeout(wait);
  if (flag('stage')) {
    const stage = await page.evaluate(() => ({ ...(document.querySelector('[data-testid="tour-stage"]')?.dataset ?? {}) }));
    console.log('stage', JSON.stringify(stage));
  }
  await page.screenshot({ path: out, fullPage: flag('full') });
  console.log('saved', out);
} finally {
  await browser.close();
}
