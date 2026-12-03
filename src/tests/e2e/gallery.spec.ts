import { expect, test } from '@playwright/test';
import { galleryRoute } from '../../domain/constants';

test('Planet records station visits, confirms a strategy and restores progress', async ({ page }) => {
  await page.goto(galleryRoute('planet'));
  const progress = page.getByRole('status').filter({ hasText: 'stations visited' });
  const dialog = page.getByRole('dialog');
  const past = page.getByRole('button', { name: /Past · 2010–2019/ });
  const present = page.getByRole('button', { name: /Present · 2026/ });
  const future = page.getByRole('button', { name: /Future · 2046/ });

  await expect(progress).toContainText('0 of 3 stations visited');
  await expect(past).toBeEnabled();
  await past.focus();
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('heading', { name: 'The Rise of Solar Energy' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(past).toBeFocused();
  await expect(progress).toContainText('1 of 3 stations visited');

  await present.click();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await future.click();
  await expect(dialog).toContainText('Possible 2046 scenario · strategy preview');
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(progress).toContainText('3 of 3 stations visited');
  await expect(progress).toContainText('Strategy pending');

  const choose = page.getByRole('button', { name: 'Choose a strategy' });
  await choose.click();
  await dialog.getByRole('radio', { name: 'Nuclear renaissance' }).check();
  await page.keyboard.press('Escape');
  await expect(choose).toBeFocused();
  await expect(progress).toContainText('Strategy pending');

  await choose.click();
  await dialog.getByRole('radio', { name: 'Nuclear renaissance' }).check();
  await dialog.getByRole('button', { name: 'Confirm strategy' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Review your strategy' })).toBeFocused();
  await expect(progress).toContainText('Strategy confirmed · Nuclear renaissance');
  await expect(progress).toContainText('Gallery complete');

  await page.reload();
  await expect(progress).toContainText('3 of 3 stations visited');
  await expect(progress).toContainText('Gallery complete');
  await future.click();
  await expect(dialog.getByRole('heading', { name: 'The Nuclear Renaissance' })).toBeVisible();
});

test('Planet remains playable when browser storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage disabled', 'SecurityError');
      },
    });
  });
  await page.goto(galleryRoute('planet'));
  await expect(page.getByText('Saving is unavailable.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /Past · 2010–2019/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await expect(page.getByText('1 of 3 stations visited')).toBeVisible();
});
