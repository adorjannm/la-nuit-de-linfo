import { expect, test, type Page } from '@playwright/test';
import { ROUTES, VISITOR_STORAGE_KEY } from '../../domain/constants';
import { createInitialVisitorState } from '../../domain/visitor';

/*
 * Council budget flow plus the GreenSkill render guard (docs/challenges/greenskill.md): a ±5
 * click must re-render only the gallery rows whose props changed. The greenskill-analyser
 * browser probe counts React renders through a DevTools hook and maps them to rows.
 */
const PROBE = '.claude/skills/greenskill-analyser/scripts/browser-probe.js';
const ROWS = 'section[aria-labelledby="galleries-heading"] li';

declare global {
  interface Window {
    __greenskill: { reset(): void; touched(selector: string): number };
  }
}

/** Runs `action` and returns how many gallery rows re-rendered meanwhile. */
async function rowsRerenderedBy(page: Page, action: () => Promise<void>): Promise<number> {
  await page.evaluate(() => window.__greenskill.reset());
  await action();
  return page.evaluate((rows) => window.__greenskill.touched(rows), ROWS);
}

async function openCouncil(page: Page) {
  await page.goto(ROUTES.council);
  // Hydrated: the rows render only once stored progress has been read.
  await expect(page.getByRole('heading', { name: 'Your six galleries' })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript({ path: PROBE });
});

test('moving credits updates the budget and re-renders only the changed row', async ({ page }) => {
  await openCouncil(page);
  const spent = page.getByRole('meter', { name: 'Credits spent' });

  const addPlanet = await rowsRerenderedBy(page, async () => {
    await page.getByRole('button', { name: '+5 credits to The Planet' }).click();
    await expect(page.locator('#council-amount-planet')).toHaveText('5 credits');
  });
  const addBeyondEarth = await rowsRerenderedBy(page, async () => {
    await page.getByRole('button', { name: '+5 credits to Beyond Earth' }).click();
    await expect(page.locator('#council-amount-beyond-earth')).toHaveText('5 credits');
  });
  await expect(spent).toHaveAttribute('aria-valuenow', '10');
  const removePlanet = await rowsRerenderedBy(page, async () => {
    await page.getByRole('button', { name: '−5 credits from The Planet' }).click();
    await expect(page.locator('#council-amount-planet')).toHaveText('0 credits');
  });
  await expect(spent).toHaveAttribute('aria-valuenow', '5');

  expect([addPlanet, addBeyondEarth, removePlanet]).toEqual([1, 1, 1]);
});

test('a rejected allocation shows its alert and freeing credits clears it', async ({ page }) => {
  await page.goto(ROUTES.council);
  const state = createInitialVisitorState();
  state.galleries.planet.investment = 100;
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ]);
  await openCouncil(page);
  const alert = page.getByRole('main').getByRole('alert');

  // Only the rejected row changes: it gains the alert.
  const rejected = await rowsRerenderedBy(page, async () => {
    await page.getByRole('button', { name: '+5 credits to Beyond Earth' }).click();
    await expect(alert).toContainText('Not enough credits');
  });
  // Two rows change: The Planet's amount, and Beyond Earth losing its alert.
  const freed = await rowsRerenderedBy(page, async () => {
    await page.getByRole('button', { name: '−5 credits from The Planet' }).click();
    await expect(alert).toHaveCount(0);
  });
  await expect(page.locator('#council-amount-planet')).toHaveText('95 credits');

  expect([rejected, freed]).toEqual([1, 2]);
});
