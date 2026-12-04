import { expect, test, type Page } from '@playwright/test';

// Society gallery (S1–S4 and Humanity in 100 People) in its walkthrough room, checked through
// the accessible exhibit list so it holds with or without WebGL.
const society = '/rooms/society/';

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

test('the Society room lists its four exhibits and the central installation', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(society);
  await expect(page.getByRole('heading', { level: 1, name: 'Society' })).toBeVisible();
  await expect(page.getByText(/The Human Forum/)).toBeVisible();

  const exhibits = page.getByRole('group', { name: 'Exhibits' }).getByRole('button');
  await expect(exhibits).toHaveText([
    'Walk to Social Media',
    'Walk to The Gig Economy',
    'Walk to Affordable Aviation',
    'Walk to Digital Education',
    'Walk to Humanity in 100 People',
  ]);
});

test('walking to an exhibit by keyboard shows its summary', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(society);
  const aviation = page.getByRole('button', { name: 'Walk to Affordable Aviation' });
  await aviation.focus();
  await page.keyboard.press('Enter');
  await expect(aviation).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { level: 2, name: 'Affordable Aviation' })).toBeVisible();
  await expect(page.getByText(/Low-cost airlines and cheaper fares/)).toBeVisible();
});

test('the Humanity in 100 People description carries every indicator as text', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(society);
  await page.getByRole('button', { name: 'Walk to Humanity in 100 People' }).click();
  for (const text of [
    'In 2025, about 74 of every 100 people used the internet (73.6%).',
    'In 2024, about 4 of every 100 people lived outside their country of birth (3.7%).',
  ]) {
    await expect(page.getByText(text, { exact: false })).toBeVisible();
  }
});
