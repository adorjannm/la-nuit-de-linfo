import { expect, test, type Page } from '@playwright/test';
import { ROUTES } from '../../domain/constants';

// D2 journeys: the museum seen from outside, and the only way in, through its doorway to the first room.

const FIRST_ROOM = '/rooms/planet/';

function disableWebGL(page: Page) {
  return page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === 'webgl' || type === 'webgl2') return null;
      return (getContext as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof getContext;
  });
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

  const bodyFamily = await page.locator('body').evaluate((body) => getComputedStyle(body).fontFamily);
  await expect(page.getByText('Twenty years back, twenty years ahead.')).toHaveCSS('font-family', bodyFamily);
});

test('entrance shows the museum from outside, described once for assistive technology', async ({ page }) => {
  await page.goto(ROUTES.entrance);
  const stage = page.getByRole('img', { name: /temple front of six columns.*colossal bronze Zeus.*visitor waits/ });
  await expect(stage).toBeVisible();
  // The scene settles into the 3D canvas or, without WebGL, the drawn facade.
  await expect(stage).toHaveAttribute('data-status', /ready|unavailable/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('MUSEUM 2046');
});

test('the old atrium and gallery pages are gone, and the header carries no wayfinding', async ({ page }) => {
  for (const route of ['/museum/', '/museum/planet/']) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
  }
  await page.goto(ROUTES.entrance);
  await expect(page.getByRole('banner').getByRole('link', { name: /Atrium|Council|Hall/ })).toHaveCount(0);
});

test('the way in is a real link to the first room, reachable by keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ROUTES.entrance);
  const enter = page.getByRole('link', { name: 'Enter the museum' });
  await expect(enter).toHaveAttribute('href', FIRST_ROOM);
  await enter.focus();
  await expect(enter).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(FIRST_ROOM);
  await expect(page.getByRole('heading', { level: 1, name: 'Planet' })).toBeVisible();
});

test('without WebGL the drawn facade stands in and the link still enters the first room', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(ROUTES.entrance);
  const stage = page.getByTestId('entrance-stage');
  await expect(stage).toHaveAttribute('data-status', 'unavailable');
  await expect(stage.locator('svg')).toBeVisible();
  await expect(page.getByTestId('entrance-canvas')).toHaveCount(0);
  await page.getByRole('link', { name: 'Enter the museum' }).click();
  await expect(page).toHaveURL(FIRST_ROOM);
});

test('with the scene animating, the visitor walks in before the first room opens', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(ROUTES.entrance);
  const stage = page.getByTestId('entrance-stage');
  await expect(stage).toHaveAttribute('data-status', /ready|unavailable/, { timeout: 15_000 });
  test.skip((await stage.getAttribute('data-status')) !== 'ready', 'WebGL is unavailable on this renderer.');

  // A script click: Playwright's own click would scroll the hero, which is not what a visitor sees.
  await page.getByRole('link', { name: 'Enter the museum' }).evaluate((link: HTMLElement) => link.click());
  await expect(page.locator('header', { has: stage })).toHaveAttribute('data-entering', 'true');
  await expect(page.getByRole('status').filter({ hasText: 'Walking into the museum' })).toBeAttached();
  await expect(page).toHaveURL(ROUTES.entrance);
  await expect(page).toHaveURL(FIRST_ROOM, { timeout: 15_000 });
});

test('a fresh visit walks from the entrance through every room to the book in the Decision Chamber', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(ROUTES.entrance);
  await page.getByRole('link', { name: 'Enter the museum' }).click();
  const rooms = page.getByRole('navigation', { name: 'Rooms' });
  for (const name of ['Planet', 'Society', 'Health', 'Technology', 'Culture', 'Exploration']) {
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    const next = rooms.getByRole('link', { name: /Next room/ });
    await next.focus();
    await page.keyboard.press('Enter');
  }
  // Entering the six rooms opened the chamber: its book holds one radio per item, four per gallery.
  await expect(page).toHaveURL('/rooms/chamber/');
  await expect(page.getByRole('heading', { level: 1, name: 'Decision Chamber' })).toBeVisible();
  await page.getByRole('group', { name: 'Exhibits' }).getByRole('button', { name: /The Book of Time/ }).click();
  const book = page.getByRole('dialog', { name: 'The Book of Time' });
  await expect(book.getByRole('heading', { name: 'Visit every gallery first' })).toHaveCount(0);
  await expect(book.getByRole('radio')).toHaveCount(24);
});

test('the first room leads back out to the entrance', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(FIRST_ROOM);
  const previous = page.getByRole('navigation', { name: 'Rooms' }).getByRole('link', { name: /Previous room/ });
  await expect(previous).toHaveAttribute('href', ROUTES.entrance);
  await expect(previous).toContainText('The Entrance');
});
