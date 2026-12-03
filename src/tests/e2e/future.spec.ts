import { expect, test, type Page } from '@playwright/test';
import { GALLERY_IDS, ROUTES, STATIONS, VISITOR_STORAGE_KEY, galleryRoute } from '../../domain/constants';
import type { GalleryId, GalleryProgress, StrategyId } from '../../domain/types';
import { createInitialVisitorState } from '../../domain/visitor';

// D7 journeys: Hall of Tomorrow gate and artifacts, letter print/reset, Council budget.

function done(strategy: StrategyId, investment = 0): GalleryProgress {
  return { visited: [...STATIONS], strategy, investment };
}

function allComplete(): Record<GalleryId, GalleryProgress> {
  return Object.fromEntries(GALLERY_IDS.map((id) => [id, done('a')])) as Record<GalleryId, GalleryProgress>;
}

async function seed(page: Page, galleries: Partial<Record<GalleryId, GalleryProgress>>) {
  const state = createInitialVisitorState();
  state.started = true;
  Object.assign(state.galleries, galleries);
  await page.goto(ROUTES.privacy);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ] as const);
}

test.describe('Hall of Tomorrow gate', () => {
  test('stays sealed on direct entry with five of six galleries complete', async ({ page }) => {
    const galleries = allComplete();
    galleries.essentials = { visited: ['past', 'present'], strategy: null, investment: 10 };
    await seed(page, galleries);

    await page.goto(ROUTES.future);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Hall of Tomorrow is sealed');
    await expect(page.getByText('5 of 6 galleries complete')).toBeVisible();
    await expect(page.getByText('2 of 3 stations opened · choice pending')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Visit The Essentials' })).toHaveAttribute(
      'href',
      galleryRoute('essentials'),
    );
    await expect(page.getByRole('main').getByRole('article')).toHaveCount(0);

    await page.goto(ROUTES.letter);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your letter from 2046 is sealed');
    await expect(page.getByText('Dear visitor of 2026,')).toHaveCount(0);
  });

  test('opens with six artifacts and the civilization chart once all six are complete', async ({ page }) => {
    const galleries = allComplete();
    galleries.planet = done('b', 40);
    await seed(page, galleries);

    await page.goto(ROUTES.future);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('The Hall of Tomorrow');
    await expect(main.getByRole('img', { name: /Your world in 2046/ })).toBeVisible();
    await expect(main.getByRole('article')).toHaveCount(GALLERY_IDS.length);

    const planet = main.getByRole('article').first();
    await expect(planet).toContainText('Nuclear renaissance');
    await expect(planet).toContainText('40 credits · High investment');
    await expect(planet).toContainText('Possible 2046 scenario — not a prediction');
    await expect(main.getByRole('link', { name: 'Read your letter from 2046' })).toHaveAttribute(
      'href',
      ROUTES.letter,
    );
  });
});

test.describe('Council budget', () => {
  test('never exceeds 100 credits and frees credits by lowering another gallery', async ({ page }) => {
    await seed(page, { planet: done('a', 95) });
    await page.goto(ROUTES.council);
    const meter = page.getByRole('meter', { name: 'Credits spent' });
    await expect(meter).toHaveAttribute('aria-valuenow', '95');

    await page.getByRole('button', { name: '+5 credits to The Human Mind' }).click();
    await expect(meter).toHaveAttribute('aria-valuenow', '100');

    await page.getByRole('button', { name: '+5 credits to The Essentials' }).click();
    await expect(page.getByRole('main').getByRole('alert')).toContainText('Not enough credits');
    await expect(meter).toHaveAttribute('aria-valuenow', '100');

    await page.getByRole('button', { name: '−5 credits from The Planet' }).click();
    await page.getByRole('button', { name: '+5 credits to The Essentials' }).click();
    await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
    await expect(meter).toHaveAttribute('aria-valuenow', '100');

    await page.getByRole('button', { name: 'Clear all allocations' }).click();
    await expect(meter).toHaveAttribute('aria-valuenow', '0');
    await page.reload();
    await expect(meter).toHaveAttribute('aria-valuenow', '0');
  });

  test('a reallocation in the Council changes the Hall immediately', async ({ page }) => {
    await seed(page, allComplete());
    await page.goto(ROUTES.council);
    const plus = page.getByRole('button', { name: '+5 credits to The Planet' });
    for (let step = 0; step < 6; step += 1) await plus.click();
    await expect(page.getByRole('meter', { name: 'Credits spent' })).toHaveAttribute('aria-valuenow', '30');

    await page.getByRole('link', { name: 'Enter the Hall of Tomorrow' }).click();
    await expect(page).toHaveURL(ROUTES.future);
    await expect(page.getByRole('main').getByRole('article').first()).toContainText(
      '30 credits · High investment',
    );
  });

  test('lists unfinished galleries and keeps the Hall link hidden until all are complete', async ({ page }) => {
    await seed(page, { planet: done('c', 10) });
    await page.goto(ROUTES.council);
    await expect(page.getByText('1 of 6 complete')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Visit The Human Body to complete' })).toHaveAttribute(
      'href',
      galleryRoute('human-body'),
    );
    await expect(page.getByText('Complete 5 more galleries to open the Hall of Tomorrow.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Enter the Hall of Tomorrow' })).toHaveCount(0);
  });
});

test.describe('Letter from 2046', () => {
  test('prints through the browser dialog and links back to the Council', async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { printCalls: number }).printCalls = 0;
      window.print = () => {
        (window as unknown as { printCalls: number }).printCalls += 1;
      };
    });
    const galleries = allComplete();
    galleries.planet = done('b', 30);
    await seed(page, galleries);

    await page.goto(ROUTES.letter);
    const letter = page.getByRole('article', { name: 'A letter from 2046' });
    await expect(letter).toContainText('Dear visitor of 2026,');
    await expect(letter).toContainText('You chose a path in 6 galleries and invested 30 of your 100');
    await expect(letter).toContainText('not a prediction');
    await expect(letter).toContainText('AURA');

    await page.getByRole('button', { name: 'Print or save as PDF' }).click();
    expect(await page.evaluate(() => (window as unknown as { printCalls: number }).printCalls)).toBe(1);
    await expect(page.getByRole('link', { name: 'Try another future in the Council' })).toHaveAttribute(
      'href',
      ROUTES.council,
    );
  });

  test('reset asks for confirmation, then clears the visit and reseals the Hall', async ({ page }) => {
    await seed(page, allComplete());
    await page.goto(ROUTES.letter);

    await page.getByRole('button', { name: 'Start a new visit' }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('article', { name: 'A letter from 2046' })).toBeVisible();

    await page.getByRole('button', { name: 'Start a new visit' }).click();
    await page.getByRole('button', { name: 'Yes, clear my visit' }).click();
    await expect(page).toHaveURL(ROUTES.entrance);

    await page.goto(ROUTES.future);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Hall of Tomorrow is sealed');
    await expect(page.getByText('0 of 6 galleries complete')).toBeVisible();
  });
});
