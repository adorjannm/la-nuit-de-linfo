import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { planetGallery } from '../../content/galleries/planet';
import { galleryRoute, VISITOR_STORAGE_KEY } from '../../domain/constants';
import { createInitialVisitorState } from '../../domain/visitor';

test('spatial displays move the camera and both views share progress', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(galleryRoute('planet'));
  const supportsWebGL = await page.evaluate(() => {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return context !== null;
  });
  test.skip(!supportsWebGL, 'The browser runner has no WebGL2 renderer.');

  const reset = page.getByRole('button', { name: 'Reset view' });
  await expect(reset).toBeEnabled();

  const canvas = page.getByRole('region', { name: 'Walk through the gallery' }).locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('The rendered gallery has no canvas bounds.');
  const display = { x: bounds.x + bounds.width * 0.5, y: bounds.y + bounds.height * 0.53 };
  if (isMobile) await page.touchscreen.tap(display.x, display.y);
  else await page.mouse.click(display.x, display.y);
  await expect(page.getByText('Current view · Present')).toBeVisible();
  await expect(page.getByText('0 of 3 stations visited')).toBeVisible();

  await page.getByRole('button', { name: 'Open this exhibit' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: planetGallery.present.title })).toBeFocused();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByText('1 of 3 stations visited')).toBeVisible();

  const originalView = await canvas.screenshot();
  const dragBounds = await canvas.boundingBox();
  if (!dragBounds) throw new Error('The gallery has no canvas bounds at the station.');
  const start = { x: dragBounds.x + dragBounds.width * 0.5, y: dragBounds.y + dragBounds.height * 0.53 };
  const end = { x: start.x + dragBounds.width * 0.18, y: start.y };

  if (isMobile) {
    const touch = await page.context().newCDPSession(page);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
    const midpoint = { x: (start.x + end.x) / 2, y: start.y };
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [midpoint] });
    await expect.poll(async () => (await canvas.screenshot()).equals(originalView)).toBe(false);
    const firstMove = await canvas.screenshot();
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [end] });
    await expect.poll(async () => (await canvas.screenshot()).equals(firstMove)).toBe(false);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await touch.detach();
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 5 });
    await page.mouse.up();
  }

  await expect.poll(async () => (await canvas.screenshot()).equals(originalView)).toBe(false);
  await expect(page.getByText('Current view · Present')).toBeVisible();
  await expect(page.getByText('1 of 3 stations visited')).toBeVisible();
  const turnedView = await canvas.screenshot();
  await reset.click();
  await expect(page.getByText('Current view · Entrance')).toBeVisible();
  await expect.poll(async () => (await canvas.screenshot()).equals(turnedView)).toBe(false);
  await page.getByRole('button', { name: 'Move to Present' }).click();

  const accessibleView = page.getByRole('button', { name: 'Accessible view' });
  const spatialView = page.getByRole('button', { name: 'Spatial view' });
  await accessibleView.click();
  await expect(canvas).toHaveCount(0);
  await expect(page.getByText('1 of 3 stations visited')).toBeVisible();
  await spatialView.click();
  await expect(page.getByText('Current view · Present')).toBeVisible();
  await page.getByRole('button', { name: 'Open this exhibit' }).click();
  await expect(dialog.getByRole('heading', { name: planetGallery.present.title })).toBeVisible();
  await page.locator('canvas').dispatchEvent('webglcontextlost', { cancelable: true });
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: /^Present ·/ })).toBeFocused();
  await accessibleView.click();
  await page.reload();
  await expect(accessibleView).toBeEnabled();
  await expect(accessibleView).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('1 of 3 stations visited')).toBeVisible();
});

test('AURA retains completion guidance when a strategy is confirmed before the last exhibit', async ({ page }) => {
  const state = createInitialVisitorState();
  state.preferences.assistance = 'guided';
  state.preferences.navigation = 'accessible';
  state.galleries.planet = { visited: ['past', 'present'], strategy: 'b', investment: 0 };
  await page.addInitScript(({ key, state }) => {
    localStorage.setItem(key, JSON.stringify({ state, version: 1 }));
  }, { key: VISITOR_STORAGE_KEY, state });

  await page.clock.install();
  await page.goto(galleryRoute('planet'));
  const curator = page.getByRole('complementary', { name: 'Museum curator' });
  const launcher = curator.getByRole('button', { name: 'AURA', exact: true });
  await expect(curator.getByRole('heading', { name: 'Welcome to The Planet' })).toBeVisible();
  await page.clock.fastForward(8_100);
  const future = page.getByRole('button', { name: /^Future ·/ });
  await expect(future).toBeEnabled();
  await future.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByText('Gallery complete', { exact: true })).toBeVisible();

  const completion = curator.getByRole('heading', { name: 'The Planet complete', exact: true });
  await expect(completion).toBeVisible();
  await launcher.click();
  await expect(completion).toHaveCount(0);
  await launcher.click();
  await expect(completion).toBeVisible();
});

test('the accessible station opens and supplies AURA guidance when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type === 'webgl2') return null;
        return Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });
  await page.goto(galleryRoute('planet'));
  await expect(page.getByText('The spatial view is unavailable.', { exact: false })).toBeVisible();
  const past = page.getByRole('button', { name: /^Past ·/ });
  await expect(past).toBeEnabled();
  await past.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: planetGallery.past.title })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(past).toBeFocused();

  const curator = page.getByRole('complementary', { name: 'Museum curator' });
  await curator.getByRole('button', { name: 'AURA', exact: true }).click();
  await expect(curator.getByRole('heading', { name: 'Find the turning point' })).toBeVisible();
});

test('the accessible stations survive a failed spatial chunk download', async ({ page }) => {
  const chunkDirectory = 'out/_next/static/chunks';
  const spatialChunk = readdirSync(chunkDirectory).find((file) =>
    file.endsWith('.js') && readFileSync(join(chunkDirectory, file), 'utf8').includes('Walk through the gallery'),
  );
  if (!spatialChunk) throw new Error('The static export has no spatial gallery chunk.');
  await page.route(`**/_next/static/chunks/${spatialChunk}`, (route) => route.abort());

  await page.goto(galleryRoute('planet'));
  await expect(page.getByRole('status').filter({ hasText: 'The spatial view is unavailable.' })).toBeVisible();
  await page.getByRole('button', { name: /^Past ·/ }).press('Enter');
  await expect(page.getByRole('dialog').getByRole('heading', { name: planetGallery.past.title })).toBeVisible();
});
