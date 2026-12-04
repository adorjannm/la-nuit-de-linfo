import { expect, test } from '@playwright/test';
import { GALLERY_IDS, ROUTES, VISITOR_STORAGE_KEY } from '../../domain/constants';
import { ROOM_IDS, roomRoute } from '../../features/walkthrough/rooms/chain';

// Smoke tests against the static export (`out/`). Feature owners add journey specs beside this.

const routes = [...Object.values(ROUTES), ...ROOM_IDS.map(roomRoute)];

test.describe('static export', () => {
  for (const route of routes) {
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
  }

  test('unknown room is a 404', async ({ page }) => {
    const response = await page.goto('/rooms/mars/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('does not exist');
  });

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
    await page.goto(ROUTES.entrance);
    await expect(page.locator('h1')).toHaveText('MUSEUM 2046');
    await page.goto(roomRoute('planet'));
    await expect(page.locator('h1')).toHaveText('Planet');
    expect(errors).toEqual([]);
    await context.close();
  });

  test('hydration keeps progress stored before the Decision Chamber redesign', async ({ page }) => {
    const state = {
      version: 1,
      state: {
        schemaVersion: 1,
        started: true,
        tour: 'guided',
        galleries: Object.fromEntries(
          GALLERY_IDS.map((id) => [id, { visited: ['past'], strategy: 'a', investment: 0 }]),
        ),
        preferences: { assistance: 'silent', navigation: 'accessible' },
        foundAnomalies: [],
        evidenceDecisions: [],
      },
    };
    await page.goto(ROUTES.privacy);
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
      VISITOR_STORAGE_KEY,
      JSON.stringify(state),
    ] as const);
    await page.reload();
    await page.waitForLoadState('networkidle');
    const saved = JSON.parse(
      (await page.evaluate((key) => localStorage.getItem(key), VISITOR_STORAGE_KEY)) ?? 'null',
    );
    // The record was saved without erasures: they load as none, everything else is kept.
    if (saved && 'erasures' in saved.state) {
      expect(saved).toEqual({ ...state, state: { ...state.state, erasures: {}, erasuresConfirmed: false } });
    } else {
      expect(saved).toEqual(state);
    }
  });
});
