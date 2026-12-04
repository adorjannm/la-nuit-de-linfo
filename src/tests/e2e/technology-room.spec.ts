import { expect, test, type Page } from '@playwright/test';
import { technologyExhibits } from '../../content/exhibits/technology';

const room = '/rooms/technology/';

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

test('the Technology room introduces the gallery with its final reflection', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(room);
  await expect(page.getByRole('heading', { level: 1, name: 'Technology' })).toBeVisible();
  await expect(page.getByText(/how responsibly we develop and use it/)).toBeVisible();
});

test('without WebGL every Technology exhibit is reachable and described as text', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(room);
  await expect(page.getByText('3D is unavailable on this device.')).toBeVisible();
  const exhibits = page.getByRole('group', { name: 'Exhibits' });
  await expect(exhibits.getByRole('button')).toHaveCount(4);

  for (const exhibit of technologyExhibits) {
    await exhibits.getByRole('button', { name: `Walk to ${exhibit.title}` }).click();
    await expect(page.getByRole('heading', { level: 2, name: exhibit.title })).toBeVisible();
    await expect(page.getByText(exhibit.summary)).toBeVisible();
  }
});
