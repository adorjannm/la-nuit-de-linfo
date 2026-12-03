import { expect, test } from '@playwright/test';

// GAIA-46 (Ctrl+Alt+Lab): simulated readings, manual trigger and reset of the threshold alert.
test('GAIA-46 streams simulated readings, alerts on trigger and recovers on reset', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/challenges/gaia-46/');
  const sensor = page.getByRole('region', { name: /GAIA-46/ });
  const status = sensor.getByRole('status');
  const rows = sensor.locator('tbody tr');

  await expect(sensor.getByText('Simulated data · fictional device')).toBeVisible();
  await expect(status).toHaveText('Status normal.');
  await expect(rows.first()).toContainText('Normal');

  await sensor.getByRole('button', { name: 'Trigger heatwave test' }).click();
  await expect(status).toHaveText('Alert: temperature threshold exceeded.');
  await expect(rows.first()).toContainText('Above threshold');

  await sensor.getByRole('button', { name: 'Reset to normal' }).click();
  await expect(status).toHaveText('Status normal.');
  await expect(rows.first()).toContainText('Normal');

  const pause = sensor.getByRole('button', { name: 'Pause readings' });
  await pause.click();
  await expect(sensor.getByRole('button', { name: 'Resume readings' })).toHaveAttribute('aria-pressed', 'true');

  expect(errors).toEqual([]);
});
