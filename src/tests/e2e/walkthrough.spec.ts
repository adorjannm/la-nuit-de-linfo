import { expect, test as base, type Locator, type Page } from '@playwright/test';
import { ROUTES, galleryRoute } from '../../domain/constants';

const planet = '/rooms/planet/';
const society = '/rooms/society/';
const unavailable = '3D is unavailable on this device.';
// In the entrance view the floor fills the lower middle of the stage, clear of the HUD.
const FLOOR = { x: 0.5, y: 0.62 };

const test = base.extend({
  launchOptions: [async ({ browserName, launchOptions }, use) => {
    // The usual headless Chromium project uses software WebGL. Firefox and WebKit
    // must use their own renderer and may expose only the HTML fallback.
    const args = launchOptions.args ?? [];
    const softwareRendering = browserName === 'chromium' && !args.some((arg) => arg.startsWith('--use-angle='));
    await use(softwareRendering
      ? { ...launchOptions, args: [...args, '--use-gl=angle', '--use-angle=swiftshader'] }
      : launchOptions);
  }, { scope: 'worker' }],
});

function disableWebGL(page: Page) {
  return page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });
}

async function openWebGLRoom(page: Page, url = planet) {
  await page.goto(url);
  const stage = page.getByTestId('walkthrough-stage');
  const canvas = stage.and(page.locator('[data-view]')).locator('canvas[data-engine]');
  const fallback = page.getByText(unavailable);
  await expect(canvas.or(fallback).first()).toBeVisible({ timeout: 15_000 });
  test.skip(await fallback.isVisible(), 'WebGL2 is unavailable on this renderer; the HTML fallback has separate coverage.');
  await expect(stage).toHaveAttribute('data-view', 'third-person');
  return { stage, canvas };
}

async function clickFloor(page: Page, canvas: Locator, touch: boolean) {
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Expected the walkthrough canvas to have bounds.');
  const position = { x: bounds.width * FLOOR.x, y: bounds.height * FLOOR.y };
  if (touch) await canvas.tap({ position });
  else await canvas.click({ position });
}

async function observeCameraViews(stage: Locator) {
  return stage.evaluateHandle((element) => {
    const views = [element.getAttribute('data-view')];
    const observer = new MutationObserver((changes) => {
      for (const change of changes) if (change.oldValue !== views.at(-1)) views.push(change.oldValue);
      const current = element.getAttribute('data-view');
      if (current !== views.at(-1)) views.push(current);
    });
    observer.observe(element, { attributes: true, attributeFilter: ['data-view'], attributeOldValue: true });
    return {
      finish() {
        observer.disconnect();
        return views;
      },
    };
  });
}

test('the Planet gallery links to the Planet room', async ({ page }) => {
  await page.goto(galleryRoute('planet'));
  const entry = page.getByRole('link', { name: 'Try the 3D walkthrough' });
  await expect(entry).toHaveAttribute('href', planet);
});

test('without WebGL the rooms say so and stay navigable by keyboard', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(planet);
  await expect(page.getByRole('heading', { level: 1, name: 'Planet' })).toBeVisible();
  await expect(page.getByText(unavailable)).toBeVisible();
  await expect(page.getByText('No exhibits in this room yet.')).toBeVisible();

  const rooms = page.getByRole('navigation', { name: 'Rooms' });
  await expect(rooms.getByRole('link', { name: /Previous room/ })).toHaveAttribute('href', ROUTES.museum);
  const next = rooms.getByRole('link', { name: /Next room/ });
  await expect(next).toHaveAttribute('href', society);
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(society);
  await expect(page.getByRole('heading', { level: 1, name: 'Society' })).toBeVisible();
  await expect(rooms.getByRole('link', { name: /Previous room/ })).toHaveAttribute('href', planet);
  await expect(page.getByRole('status').filter({ hasText: 'Arrived from Planet' })).toBeVisible();
});

test('the previous room is on the left and the next room on the right', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(society);
  const rooms = page.getByRole('navigation', { name: 'Rooms' });
  const previous = await rooms.getByRole('link', { name: /Previous room/ }).boundingBox();
  const next = await rooms.getByRole('link', { name: /Next room/ }).boundingBox();
  if (!previous || !next) throw new Error('Expected both room links to render.');
  expect(previous.x + previous.width).toBeLessThanOrEqual(next.x);
});

test('the chain runs from the Atrium to the Hall of Tomorrow, and unknown rooms are not found', async ({ page }) => {
  await disableWebGL(page);
  await page.goto('/rooms/exploration/');
  const rooms = page.getByRole('navigation', { name: 'Rooms' });
  await expect(rooms.getByRole('link', { name: /Previous room/ })).toHaveAttribute('href', '/rooms/culture/');
  await expect(rooms.getByRole('link', { name: /Next room/ })).toHaveAttribute('href', ROUTES.future);

  const response = await page.goto('/rooms/essentials/');
  expect(response?.status()).toBe(404);
  const old = await page.goto('/museum/planet/walkthrough/');
  expect(old?.status()).toBe(404);
});

test('a floor click walks there and switches to first person', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const { stage, canvas } = await openWebGLRoom(page);
  const history = await observeCameraViews(stage);
  await clickFloor(page, canvas, Boolean(testInfo.project.use.hasTouch));
  await expect(page.getByRole('status').filter({ hasText: 'Exploring the room' })).toBeVisible();
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  expect(await history.evaluate((recording) => recording.finish()))
    .toEqual(['third-person', 'transitioning', 'first-person']);
  await history.dispose();
  await expect(page.getByTestId('reduced-motion-notice')).toHaveCount(0);
});

test('reduced motion moves straight to first person and explains why', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { stage, canvas } = await openWebGLRoom(page);
  await expect(page.getByTestId('reduced-motion-notice')).toContainText('Reduced motion is on');
  const history = await observeCameraViews(stage);
  await clickFloor(page, canvas, Boolean(testInfo.project.use.hasTouch));
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  expect(await history.evaluate((recording) => recording.finish())).toEqual(['third-person', 'first-person']);
  await history.dispose();
});

test('dragging the first-person view turns the camera without walking', async ({ page, browserName }, testInfo) => {
  const { stage, canvas } = await openWebGLRoom(page);
  const touch = Boolean(testInfo.project.use.hasTouch);
  await clickFloor(page, canvas, touch);
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  await expect(page.getByRole('status').filter({ hasText: 'Exploring the room' })).toBeVisible();

  await canvas.scrollIntoViewIfNeeded();
  const before = await canvas.screenshot({ scale: 'css' });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Expected the walkthrough canvas to have bounds.');
  const x = bounds.x + bounds.width * 0.4;
  const y = bounds.y + bounds.height * 0.4;
  const distance = bounds.width * 0.25;
  if (touch && browserName === 'chromium') {
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let step = 1; step <= 4; step++) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (distance * step) / 4, y }] });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance, y, { steps: 6 });
    await page.mouse.up();
  }

  await expect.poll(async () => !(await canvas.screenshot({ scale: 'css' })).equals(before)).toBe(true);
  await expect(page.getByRole('status').filter({ hasText: 'Exploring the room' })).toBeVisible();
});

test('with the scene animating, the next-room link walks on into the next room in one scene', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const { stage, canvas } = await openWebGLRoom(page);
  await canvas.evaluate((element) => { element.dataset.kept = 'planet'; });
  await page.getByRole('navigation', { name: 'Rooms' }).getByRole('link', { name: /Next room/ }).click();
  await expect(page.getByText('Walking to Society')).toBeVisible();
  await expect(page).toHaveURL(society, { timeout: 15_000 });

  // The same canvas carries on, in first person, just inside Society's doorway back to Planet.
  await expect(page.getByRole('heading', { level: 1, name: 'Society' })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Arrived from Planet' })).toBeVisible();
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  await expect(page.locator('canvas[data-kept="planet"]')).toHaveCount(1);

  // Back in history: the visitor stands inside Planet's doorway to Society, still in first person.
  await page.goBack();
  await expect(page).toHaveURL(planet);
  await expect(page.getByRole('status').filter({ hasText: 'Arrived from Society' })).toBeVisible();
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  await expect(page.locator('canvas[data-kept="planet"]')).toHaveCount(1);
});

test('with reduced motion, a room link arrives at the doorway without the walk', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { stage } = await openWebGLRoom(page);
  await page.getByRole('navigation', { name: 'Rooms' }).getByRole('link', { name: /Next room/ }).click();
  await expect(page).toHaveURL(society);
  await expect(page.getByRole('status').filter({ hasText: 'Arrived from Planet' })).toBeVisible();
  await expect(stage).toHaveAttribute('data-view', 'first-person');
});

test('a room opened directly starts at the entrance view', async ({ page }) => {
  const { stage } = await openWebGLRoom(page, '/rooms/health/');
  await expect(stage).toHaveAttribute('data-view', 'third-person');
  await expect(page.getByRole('status').filter({ hasText: 'At the entrance' })).toBeVisible();
});

test('a WebGL context lost during a walk leaves the room links working', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const { canvas } = await openWebGLRoom(page);
  const canLoseContext = await canvas.evaluate((element) =>
    element instanceof HTMLCanvasElement && Boolean(element.getContext('webgl2')?.getExtension('WEBGL_lose_context')),
  );
  test.skip(!canLoseContext, 'This renderer cannot simulate losing a WebGL context.');

  await clickFloor(page, canvas, false);
  await canvas.evaluate((element) => {
    if (element instanceof HTMLCanvasElement) element.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
  });
  await expect(page.getByText(unavailable)).toBeVisible();
  await page.getByRole('navigation', { name: 'Rooms' }).getByRole('link', { name: /Next room/ }).click();
  await expect(page).toHaveURL(society);
});

test('the stage is the page on wide screens and stacks on narrow ones', async ({ page }, testInfo) => {
  await page.goto(planet);
  // Layout only: the stage renders before (and without) WebGL, so this does not wait for the canvas.
  const stage = page.getByTestId('walkthrough-stage');
  await expect(stage).toBeVisible();
  const viewport = page.viewportSize();
  const box = await stage.boundingBox();
  const title = await page.getByRole('heading', { level: 1, name: 'Planet' }).boundingBox();
  const dock = await page.getByRole('navigation', { name: 'Rooms' }).boundingBox();
  if (!viewport || !box || !title || !dock) throw new Error('Room layout did not render');

  // Full bleed at every size.
  expect(Math.round(box.width)).toBe(viewport.width);

  if (testInfo.project.use.isMobile) {
    // Narrow: title above the stage, controls below it, nothing over the scene.
    expect(title.y + title.height).toBeLessThanOrEqual(box.y);
    expect(dock.y).toBeGreaterThanOrEqual(box.y + box.height);
  } else {
    // Wide: the stage fills the viewport below the header, with the title and controls over it.
    expect(box.y + box.height).toBeGreaterThanOrEqual(viewport.height - 2);
    expect(title.y).toBeGreaterThan(box.y);
    expect(dock.y + dock.height).toBeLessThanOrEqual(box.y + box.height);
  }
});
