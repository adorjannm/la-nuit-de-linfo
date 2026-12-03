import { expect, test, type Page } from '@playwright/test';
import { GALLERY_IDS, ROUTES, STATIONS, VISITOR_STORAGE_KEY } from '../../domain/constants';
import type { GalleryId, GalleryProgress } from '../../domain/types';
import { createInitialVisitorState } from '../../domain/visitor';

// D7: Hall artifact details, paths not taken, choices table and the letter postscript.

async function seedComplete(page: Page) {
  const state = createInitialVisitorState();
  state.started = true;
  for (const id of GALLERY_IDS) {
    state.galleries[id] = { visited: [...STATIONS], strategy: 'a', investment: 0 } satisfies GalleryProgress;
  }
  state.galleries.planet = { visited: [...STATIONS], strategy: 'b', investment: 40 };
  state.galleries.essentials = { visited: [...STATIONS], strategy: 'c', investment: 15 };
  await page.goto(ROUTES.privacy);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ] as const);
}

test('Hall artifacts explain their future and show the paths not taken', async ({ page }) => {
  await seedComplete(page);
  await page.goto(ROUTES.future);
  const planet = page.getByRole('main').getByRole('article').first();

  await planet.getByText('How this future came about').click();
  await expect(planet.getByText('Foundations:')).toBeVisible();

  await planet.getByText('Paths not taken, with the same credits').click();
  await expect(planet.getByText('A · Renewable transition')).toBeVisible();
  await expect(planet.getByText(/^B · /)).toHaveCount(0);
});

test('choices table lists every gallery with totals and unspent credits', async ({ page }) => {
  await seedComplete(page);
  await page.goto(ROUTES.future);
  const table = page.getByRole('table', { name: /Strategy and credits chosen for each gallery/ });
  await expect(table.getByRole('row')).toHaveCount(GALLERY_IDS.length + 2);
  const planetRow = table.getByRole('row', { name: /The Planet/ });
  await expect(planetRow).toContainText('B · Nuclear renaissance');
  await expect(planetRow).toContainText('40');
  await expect(planetRow).toContainText('High investment');
  await expect(table).toContainText('55');
  await expect(table).toContainText('45 credits left unspent');
});

test('the letter ends with a postscript of every chosen path', async ({ page }) => {
  await seedComplete(page);
  await page.goto(ROUTES.letter);
  const postscript = page.getByRole('article', { name: 'A letter from 2046' }).locator('footer');
  await expect(postscript).toContainText('P.S. Your paths');
  await expect(postscript.getByRole('listitem')).toHaveCount(GALLERY_IDS.length);
  await expect(postscript).toContainText('The Planet — Nuclear renaissance (40 credits)');
  const essentials: GalleryId = 'essentials';
  await expect(postscript.getByRole('listitem').nth(GALLERY_IDS.indexOf(essentials))).toContainText('15 credits');
});
