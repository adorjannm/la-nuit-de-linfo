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
