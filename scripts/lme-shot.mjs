// Emergency workflow: screenshot a page in your own headless browser (never share a browser
// between agents). Prints console errors, then writes the PNG. View it with your image reader.
//   node scripts/lme-shot.mjs <url> <out.png> [--wait=2500] [--mobile] [--full] [--firefox|--webkit]
//   node scripts/lme-shot.mjs "http://localhost:3101/?at=planet:item-0&q=high" shot.png
// Software WebGL is slow: with q=high give it --wait=6000.
import { chromium, devices, firefox, webkit } from '@playwright/test';

const [url, out = 'shot.png', ...flags] = process.argv.slice(2);
if (!url) {
  console.error('usage: node scripts/lme-shot.mjs <url> <out.png> [--wait=ms] [--mobile] [--full] [--firefox|--webkit]');
  process.exit(2);
}
const flag = (name) => flags.includes(`--${name}`);
const wait = Number(flags.find((entry) => entry.startsWith('--wait='))?.slice(7) ?? 2500);

const engine = flag('firefox') ? firefox : flag('webkit') ? webkit : chromium;
const browser = await engine.launch(
  engine === chromium
    ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }
    : {},
);
const context = await browser.newContext(
  flag('mobile') ? { ...devices['Pixel 7'] } : { viewport: { width: 1440, height: 810 } },
);
const page = await context.newPage();
page.on('console', (message) => {
  if (message.type() === 'error') console.log('console.error:', message.text().slice(0, 300));
});
page.on('pageerror', (error) => console.log('pageerror:', String(error).slice(0, 300)));
try {
  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  await page.waitForTimeout(wait);
  await page.screenshot({ path: out, fullPage: flag('full') });
  console.log('saved', out);
} finally {
  await browser.close();
}
