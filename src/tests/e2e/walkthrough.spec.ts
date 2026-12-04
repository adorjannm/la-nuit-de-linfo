import { expect, test } from '@playwright/test';
import { galleryRoute } from '../../domain/constants';

const planet = galleryRoute('planet');
const walkthrough = '/museum/planet/walkthrough/';
const unavailable = '3D is unavailable on this device.';

// Use Chromium's software renderer on headless runners without a physical GPU.
test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader'] } });

test('Planet walkthrough works by keyboard without WebGL and shares gallery progress', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });

  await page.goto(planet);
  const entry = page.getByRole('link', { name: 'Try the 3D walkthrough' });
  await expect(entry).toHaveAttribute('href', walkthrough);
  await entry.click();
  await expect(page).toHaveURL(walkthrough);
  await expect(page.getByText(unavailable)).toBeVisible();

  const progress = page.getByRole('status').filter({ hasText: 'stations visited' });
  await expect(progress).toContainText('0 of 3 stations visited');
  await page.getByRole('button', { name: 'Walk to Past' }).press('Enter');
  await expect(page.getByText('Arrived at the Past station')).toBeVisible();
  await expect(progress).toContainText('0 of 3 stations visited');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  const open = page.getByRole('button', { name: 'Open exhibit', exact: true });
  await open.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'The Rise of Solar Energy' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(progress).toContainText('1 of 3 stations visited');

  await page.goto(planet);
  await expect(progress).toContainText('1 of 3 stations visited');
});

test('the scene lets desktop and touch visitors travel between stations', async ({ page }, testInfo) => {
  await page.goto(walkthrough);
  const canvas = page.getByRole('main').locator('canvas');
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute('data-engine', /^three\.js/);
  await expect(page.getByText(unavailable)).toBeHidden();
  expect(await canvas.evaluate((element) =>
    element instanceof HTMLCanvasElement && element.getContext('webgl2') !== null,
  )).toBe(true);

  await expect(page.getByTestId('reduced-motion-notice')).toHaveCount(0);

  const touch = testInfo.project.use.hasTouch;
  for (const station of ['Present', 'Future']) {
    const walk = page.getByRole('button', { name: `Walk to ${station}` });
    if (touch) {
      await walk.tap();
    } else {
      await walk.click();
    }
    await expect(page.getByText(`Arrived at the ${station} station`)).toBeVisible();
  }

  const open = page.getByRole('button', { name: 'Open exhibit', exact: true });
  if (touch) {
    await open.tap();
  } else {
    await open.click();
  }
  await expect(page.getByRole('dialog')).toContainText('Possible 2046 scenario');
});

test('reduced motion explains why the visitor moves instantly', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(walkthrough);
  await expect(page.getByRole('main').locator('canvas')).toBeVisible();
  await expect(page.getByTestId('reduced-motion-notice')).toContainText('Reduced motion is on');

  const walk = page.getByRole('button', { name: 'Walk to Past' });
  if (testInfo.project.use.hasTouch) {
    await walk.tap();
  } else {
    await walk.click();
  }
  await expect(page.getByText('Arrived at the Past station')).toBeVisible();
});

test('the stage is the page on wide screens and stacks on narrow ones', async ({ page }, testInfo) => {
  await page.goto(walkthrough);
  const stage = page.getByTestId('walkthrough-canvas');
  await expect(stage).toBeVisible();
  const viewport = page.viewportSize();
  const box = await stage.boundingBox();
  const title = await page.getByRole('heading', { level: 1, name: 'The Planet' }).boundingBox();
  const rail = await page.getByRole('group', { name: 'Station controls' }).boundingBox();
  if (!viewport || !box || !title || !rail) throw new Error('Walkthrough layout did not render');

  // Full bleed at every size.
  expect(Math.round(box.width)).toBe(viewport.width);

  if (testInfo.project.use.isMobile) {
    // Narrow: title above the stage, station rail below it, nothing over the scene.
    expect(title.y + title.height).toBeLessThanOrEqual(box.y);
    expect(rail.y).toBeGreaterThanOrEqual(box.y + box.height);
  } else {
    // Wide: the stage fills the viewport below the header, with the title and rail over it.
    expect(box.y + box.height).toBeGreaterThanOrEqual(viewport.height - 2);
    expect(title.y).toBeGreaterThan(box.y);
    expect(rail.y + rail.height).toBeLessThanOrEqual(box.y + box.height);
  }
});
