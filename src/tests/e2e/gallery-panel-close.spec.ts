import { expect, test, type Page } from '@playwright/test';
import { galleryRoute } from '../../domain/constants';

// Regression tests for #61 (fixed in #65). A <dialog>'s `close` event is queued after the dialog
// closes, and on a busy device it can arrive after the visitor has already moved on. Escape and
// the Close button must therefore close the panel within the key press or click itself.
//
// Each test takes the visitor's next action inside the same browser task as the Escape or click,
// right after the app has handled it, so it always lands before the queued `close` event. On a
// fast machine the race would otherwise be hidden.

/** Runs `action` once, in the same task, right after the app has handled the next `type` event. */
async function afterApp(page: Page, type: 'cancel' | 'click', action: 'open-present' | 'focus-choose') {
  await page.evaluate(
    ({ type, action }) => {
      const findButton = (match: (text: string) => boolean) =>
        [...document.querySelectorAll('button')].find((b) => match(b.textContent?.trim() ?? ''))!;
      const run = () => {
        if (action === 'open-present') findButton((t) => t.startsWith('Present')).click();
        else findButton((t) => t === 'Choose a strategy').focus();
      };
      // `cancel` does not bubble and React listens on the dialog itself: a later listener there
      // runs after React's. Clicks are handled by React on the document: `window` runs after it.
      const target = type === 'cancel' ? document.querySelector('dialog')! : window;
      target.addEventListener(type, run, { once: true });
    },
    { type, action },
  );
}

/** Lets any queued `close` event arrive. */
async function settle(page: Page) {
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 150)));
}

test('Escape closes the panel at once, so a quickly opened next exhibit stays open', async ({ page }) => {
  await page.goto(galleryRoute('planet'));
  const dialog = page.getByRole('dialog');
  const past = page.getByRole('button', { name: /Past · 2010–2019/ });
  await expect(past).toBeEnabled();
  await past.focus();
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('heading', { name: 'The Rise of Solar Energy' })).toBeFocused();

  await afterApp(page, 'cancel', 'open-present');
  await page.keyboard.press('Escape');

  const present = dialog.getByRole('heading', { name: 'The Global Energy Transition' });
  await expect(present).toBeFocused();
  await settle(page);
  await expect(dialog).toHaveCount(1);
  await expect(present).toBeFocused();
});

test('the Close button closes the panel at once, so focus stays where the visitor moves it', async ({
  page,
}) => {
  await page.goto(galleryRoute('planet'));
  const dialog = page.getByRole('dialog');
  const future = page.getByRole('button', { name: /Future · 2046/ });
  const choose = page.getByRole('button', { name: 'Choose a strategy' });
  await expect(future).toBeEnabled();
  await future.click();
  await expect(dialog).toHaveCount(1);

  await afterApp(page, 'click', 'focus-choose');
  await dialog.getByRole('button', { name: 'Close' }).click();

  await expect(dialog).toHaveCount(0);
  await settle(page);
  await expect(choose).toBeFocused();
});
