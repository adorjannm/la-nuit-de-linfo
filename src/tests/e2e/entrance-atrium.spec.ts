import { expect, test, type Page } from '@playwright/test';
import { GALLERY_IDS, ROUTES, VISITOR_STORAGE_KEY, galleryRoute } from '../../domain/constants';
import type { GalleryId, GalleryProgress } from '../../domain/types';

// D2 journeys: entrance start/resume/reset and the atrium map, progress and Hall gate.

const complete: GalleryProgress = { visited: ['past', 'present', 'future'], strategy: 'a', investment: 10 };
const empty: GalleryProgress = { visited: [], strategy: null, investment: 0 };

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

test('entrance loads the local serif and keeps the inscription on one line', async ({ page }) => {
  const [fontResponse] = await Promise.all([
    page.waitForResponse((response) => response.request().resourceType() === 'font'),
    page.goto(ROUTES.entrance),
  ]);
  expect(fontResponse.ok()).toBe(true);
  const fontUrl = new URL(fontResponse.url());
  expect(fontUrl.origin).toBe(new URL(page.url()).origin);
  expect(fontUrl.pathname).toMatch(/\.woff2$/);

  const title = page.getByRole('heading', { name: 'MUSEUM 2046' });
  const typography = await title.evaluate(async (element) => {
    const { fontFamily, fontWeight } = getComputedStyle(element);
    const primaryFamily = fontFamily.split(',')[0];
    const faces = await document.fonts.load(`${fontWeight} 32px ${primaryFamily}`, 'MUSEUM 2046');
    const titleRange = document.createRange();
    titleRange.selectNodeContents(element);
    const bounds = titleRange.getBoundingClientRect();
    return {
      fontFamily,
      fontWeight,
      loadedWeights: faces.filter((face) => face.status === 'loaded').map((face) => face.weight),
      lines: titleRange.getClientRects().length,
      fitsViewport: bounds.left >= 0 && bounds.right <= window.innerWidth,
    };
  });
  expect(typography.fontFamily).toContain('Iowan Old Style');
  expect(typography.fontWeight).toBe('500');
  expect(typography.loadedWeights).toEqual(['500']);
  expect(typography.lines).toBe(1);
  expect(typography.fitsViewport).toBe(true);

  await expect(page.getByRole('heading', { name: 'How the visit works' }))
    .toHaveCSS('font-family', typography.fontFamily);
  const bodyFamily = await page.locator('body').evaluate((body) => getComputedStyle(body).fontFamily);
  await expect(page.getByText('Twenty years back, twenty years ahead.'))
    .toHaveCSS('font-family', bodyFamily);
  await expect(page.getByText('Explore freely', { exact: true })).toHaveCSS('font-family', bodyFamily);
});

test('guided start leads to the atrium with a tour suggestion', async ({ page }) => {
  await page.goto(ROUTES.entrance);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('MUSEUM 2046');
  await page.getByRole('button', { name: 'Take the guided tour' }).click();
  await expect(page).toHaveURL(/\/museum\/$/);
  await expect(page.getByRole('heading', { name: 'Guided tour' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Enter The Planet' })).toHaveAttribute(
    'href',
    galleryRoute('planet'),
  );
  await expect(page.getByText('0 of 6 galleries complete')).toBeVisible();
});

test('entrance shows the museum from outside, described once for assistive technology', async ({ page }) => {
  await page.goto(ROUTES.entrance);
  const stage = page.getByRole('img', { name: /temple front of six columns.*colossal bronze Zeus/ });
  await expect(stage).toBeVisible();
  // The scene settles into the 3D canvas or, without WebGL, the drawn facade.
  await expect(stage).toHaveAttribute('data-status', /ready|unavailable/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('MUSEUM 2046');
});

test('entrance falls back to the drawn facade without WebGL and still starts a visit', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === 'webgl' || type === 'webgl2') return null;
      return (getContext as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof getContext;
  });
  await page.goto(ROUTES.entrance);
  const stage = page.getByTestId('entrance-stage');
  await expect(stage).toHaveAttribute('data-status', 'unavailable');
  await expect(stage.locator('svg')).toBeVisible();
  await expect(page.getByTestId('entrance-canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Take the guided tour' }).click();
  await expect(page).toHaveURL(/\/museum\/$/);
});

test('free start shows no tour suggestion', async ({ page }) => {
  await page.goto(ROUTES.entrance);
  await page.getByRole('button', { name: 'Explore freely' }).click();
  await expect(page).toHaveURL(/\/museum\/$/);
  await expect(page.getByText('0 of 6 galleries complete')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Guided tour' })).toHaveCount(0);
});

test('returning visitor can resume, and reset asks for confirmation', async ({ page }) => {
  const galleries = allGalleries(empty);
  galleries.planet = complete;
  await seed(page, galleries);
  await page.goto(ROUTES.entrance);

  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByText(/completed 1 of 6 galleries/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Resume visit' })).toHaveAttribute(
    'href',
    ROUTES.museum,
  );

  // Escape closes the dialog and returns focus to its opener; nothing is cleared.
  const opener = page.getByRole('button', { name: 'Start a new visit' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Start a new visit?' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Keep my visit' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();

  // Confirming clears progress and moves focus to the new choices.
  await opener.click();
  await dialog.getByRole('button', { name: 'Clear progress' }).click();
  await expect(page.getByRole('heading', { name: 'Begin your visit' })).toBeFocused();
  await page.goto(ROUTES.museum);
  await expect(page.getByText('0 of 6 galleries complete')).toBeVisible();
});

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
