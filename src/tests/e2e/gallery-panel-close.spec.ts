import { expect, test } from '@playwright/test';
import { galleryRoute } from '../../domain/constants';

// A dialog's close event is queued after the dialog has already closed. On a busy page it can
// arrive after the visitor has moved on. These tests close a panel and act before that event
// is delivered, in one synchronous step, so the race happens every time rather than under load.

test('a late close event does not close the next exhibit opened in the same panel', async ({ page }) => {
  await page.goto(galleryRoute('planet'));
  const dialog = page.getByRole('dialog');
  const past = page.getByRole('button', { name: /Past · 2010–2019/ });
  await expect(past).toBeEnabled();
  await past.click();
  await expect(dialog.getByRole('heading', { name: 'The Rise of Solar Energy' })).toBeFocused();

  // Close Past and open Present before Past's close event is delivered.
  await page.evaluate(() => {
    document.querySelector('dialog')!.close();
    const present = [...document.querySelectorAll('button')].find((b) =>
      b.textContent?.startsWith('Present'),
    )!;
    present.click();
  });

  await expect(dialog.getByRole('heading', { name: 'The Global Energy Transition' })).toBeFocused();
  // Give the queued close event time to arrive; Present must still be open.
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 100)));
  await expect(dialog.getByRole('heading', { name: 'The Global Energy Transition' })).toBeVisible();
});

test('a late close event does not pull focus back from where the visitor moved it', async ({ page }) => {
  await page.goto(galleryRoute('planet'));
  const dialog = page.getByRole('dialog');
  const future = page.getByRole('button', { name: /Future · 2046/ });
  const choose = page.getByRole('button', { name: 'Choose a strategy' });
  await expect(future).toBeEnabled();
  await future.click();
  await expect(dialog).toHaveCount(1);

  // Close the exhibit and move focus to the decision button before the close event arrives.
  await page.evaluate(() => {
    document.querySelector('dialog')!.close();
    const target = [...document.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Choose a strategy',
    )!;
    target.focus();
  });

  await expect(dialog).toHaveCount(0);
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 100)));
  await expect(choose).toBeFocused();
});
