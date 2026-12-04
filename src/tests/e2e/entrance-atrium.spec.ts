import { expect, test, type Page } from '@playwright/test';
import { GALLERY_IDS, ROUTES, VISITOR_STORAGE_KEY } from '../../domain/constants';
import type { GalleryId, GalleryProgress } from '../../domain/types';

// D2 journeys: the atrium map, progress and Hall gate. (`/` is now the 3D tour: the old entrance cases are gone.)

const complete: GalleryProgress = { visited: ['past', 'present', 'future'], strategy: 'a', investment: 10 };

function allGalleries(progress: GalleryProgress): Record<GalleryId, GalleryProgress> {
  return Object.fromEntries(GALLERY_IDS.map((id) => [id, progress])) as Record<GalleryId, GalleryProgress>;
}

async function seed(page: Page, galleries: Record<string, GalleryProgress>, tour = 'guided') {
  const state = {
    version: 1,
    state: {
      schemaVersion: 1,
      started: true,
      tour,
      galleries,
      preferences: { assistance: 'discreet', navigation: 'immersive' },
      foundAnomalies: [],
      evidenceDecisions: [],
    },
  };
  await page.goto(ROUTES.privacy);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify(state),
  ] as const);
}

test('atrium map shows progress and keeps the Hall locked until all six are complete', async ({
  page,
}) => {
  const galleries = allGalleries(complete);
  galleries.essentials = { visited: ['past'], strategy: null, investment: 0 };
  await seed(page, galleries, 'free');
  await page.goto(ROUTES.museum);

  await expect(page.getByText('5 of 6 galleries complete')).toBeVisible();
  await expect(page.getByText('50 of 100 credits allocated, 50 remaining.')).toBeVisible();
  const plan = page.getByRole('navigation', { name: 'Floor plan' });
  await expect(plan.getByRole('link', { name: /^The Essentials.*In progress$/ })).toBeVisible();
  await expect(plan.getByRole('link', { name: /Hall of Tomorrow/ })).toHaveCount(0);
  await expect(page.getByText(/Locked\. Complete 1 more gallery/)).toBeVisible();
});

test('atrium opens the Hall once all six galleries are complete', async ({ page }) => {
  await seed(page, allGalleries(complete));
  await page.goto(ROUTES.museum);
  await expect(page.getByText('6 of 6 galleries complete')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Enter the Hall of Tomorrow' })).toHaveAttribute(
    'href',
    ROUTES.future,
  );
  await expect(
    page.getByRole('navigation', { name: 'Floor plan' }).getByRole('link', { name: /Hall of Tomorrow/ }),
  ).toHaveAttribute('href', ROUTES.future);
});

test('atrium galleries are reachable by keyboard', async ({ page }) => {
  await page.goto(ROUTES.museum);
  const planetLink = page
    .getByRole('navigation', { name: 'Floor plan' })
    .getByRole('link', { name: /^The Planet/ });
  await planetLink.focus();
  await expect(planetLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/museum\/planet\/$/);
});
