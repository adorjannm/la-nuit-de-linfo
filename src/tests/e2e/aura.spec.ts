import { expect, test } from '@playwright/test';
import { ROUTES } from '../../domain/constants';

test('on the tour title screen AURA stays a launcher and never says the old site lines', async ({ page }) => {
  await page.goto(ROUTES.entrance);
  const curator = page.getByRole('complementary', { name: 'Museum curator' });
  const launcher = curator.getByRole('button', { name: 'AURA', exact: true });
  await expect(launcher).toBeEnabled();
  await expect(launcher).toHaveAttribute('aria-expanded', 'false');
  await expect(curator.getByRole('status')).toBeEmpty();
  await expect(curator).not.toContainText(/atrium|six galleries|credits/i);

  // Selecting the launcher opens her help with the settings as a popover.
  await launcher.click();
  await expect(curator.getByRole('heading', { name: 'I am AURA, your guide' })).toBeVisible();
  await expect(curator.getByRole('slider', { name: /How often AURA speaks/ })).toBeVisible();
  await expect(curator.locator('a[href^="/museum"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(launcher).toHaveAttribute('aria-expanded', 'false');
});
