import { expect, test } from '@playwright/test';
import { ROUTES } from '../../domain/constants';

// Smoke tests against the static export (`out/`). The tour at `/` has its own specs.

/** The information pages the site still serves beside the tour. */
const pages = [ROUTES.sources, ROUTES.credits, ROUTES.privacy, ROUTES.challenges, ROUTES.gaia46];

/** Routes of the older six-gallery site: each must now be a 404. */
const removed = [
  '/museum/',
  '/museum/planet/',
  '/museum/planet/walkthrough/',
  '/council/',
  '/future/',
  '/future/letter/',
  '/archive/',
  '/about/',
  '/challenges/data-detective/',
];

const REMOVED_LINKS = removed.map((route) => `a[href^="${route}"]`).join(', ');

test.describe('static export', () => {
  for (const route of pages) {
    test(`direct request ${route} renders without console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
      page.on('pageerror', (err) => errors.push(err.message));

      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      expect(errors).toEqual([]);
    });

    test(`${route} links back to the museum and to no removed page`, async ({ page }) => {
      await page.goto(route);
      const main = page.getByRole('navigation', { name: 'Main' });
      await expect(main.getByRole('link')).toHaveCount(1);
      await expect(main.getByRole('link', { name: 'Back to the museum' })).toHaveAttribute('href', ROUTES.entrance);
      await expect(page.locator(REMOVED_LINKS)).toHaveCount(0);
    });
  }

  for (const route of removed) {
    test(`removed route ${route} is a 404 that leads back to the museum`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { level: 1 })).toContainText('does not exist');
      await expect(
        page.getByRole('main').getByRole('link', { name: 'Back to the museum' }),
      ).toHaveAttribute('href', ROUTES.entrance);
    });
  }

  test('pages work with storage disabled', async ({ browser }) => {
    const context = await browser.newContext();
    await context.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Storage disabled', 'SecurityError');
        },
      });
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(ROUTES.privacy);
    await expect(page.locator('h1')).toHaveText('Privacy');
    expect(errors).toEqual([]);
    await context.close();
  });
});
