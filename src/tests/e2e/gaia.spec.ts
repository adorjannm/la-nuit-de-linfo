import { expect, test, type Locator, type Page } from '@playwright/test';
import { ROUTES } from '../../domain/constants';
import { roomRoute } from '../../features/walkthrough/rooms/chain';
import { HISTORY_LIMIT, TICK_MS } from '../../features/challenges/gaia/simulation';

// GAIA-46 (Ctrl+Alt+Lab): simulated readings on a compressed day, the brief's required
// « Simuler un dépassement » button, reset and pause, the full history, the labelled chart ends
// and the way in from The Planet.

const ALERT = 'Alert: temperature threshold exceeded.';
const NORMAL = 'Status normal.';

function sensorParts(page: Page) {
  const sensor = page.getByRole('region', { name: /^GAIA-46 · Street sensor/ });
  const latest = sensor.getByRole('table', { name: /^Latest 10 simulated readings/ });
  return {
    sensor,
    latest,
    rows: latest.locator('tbody tr'),
    status: sensor.getByRole('status'),
    trigger: sensor.getByRole('button', { name: 'Simuler un dépassement' }),
    reset: sensor.getByRole('button', { name: 'Reset to normal' }),
  };
}

/** Simulated time (HH:MM) of the newest table row, in minutes since midnight. */
async function newestMinutes(rows: Locator): Promise<number> {
  const text = (await rows.first().locator('td').first().textContent()) ?? '';
  const match = /^(\d\d):(\d\d)$/.exec(text.trim());
  expect(match, `simulated time "${text}"`).not.toBeNull();
  return Number(match![1]) * 60 + Number(match![2]);
}

test('GAIA-46 alerts at once on « Simuler un dépassement » and recovers on reset', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto(ROUTES.gaia46);
  const identity = page.getByRole('region', { name: 'The device' });
  await expect(identity).toContainText('Where it would be installed');
  await expect(identity).toContainText('Why it matters');

  const { sensor, status, rows, trigger, reset } = sensorParts(page);

  await expect(sensor.getByText('Simulated data · fictional device')).toBeVisible();
  await expect(status).toHaveText(NORMAL);
  await expect(rows.first()).toContainText('Normal');
  await expect(trigger).toHaveAttribute('lang', 'fr');
  await expect(trigger).toHaveAccessibleDescription(/Simulate an exceedance/);

  // Paused, no reading arrives on its own: the alert below can only come from the click.
  await sensor.getByRole('button', { name: 'Pause readings' }).click();
  const resume = sensor.getByRole('button', { name: 'Resume readings' });
  await expect(resume).toBeVisible();
  const before = await newestMinutes(rows);

  await trigger.click();
  await expect(status).toHaveText(ALERT);
  await expect(rows.first()).toContainText('Above threshold');
  expect(((await newestMinutes(rows)) - before + 1440) % 1440).toBe(15);
  await expect(sensor).toContainText(/Alert since \d\d:\d\d/);
  await expect(sensor).toContainText('Simulated automatic response');
  await expect(trigger).toBeDisabled();

  await reset.click();
  await expect(status).toHaveText(NORMAL);
  await expect(rows.first()).toContainText('Normal');
  await expect(reset).toBeDisabled();

  // Keyboard: the trigger keeps focus after it turns itself off.
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText(ALERT);
  await expect(trigger).toBeFocused();
  await reset.click();
  await expect(status).toHaveText(NORMAL);

  // Resumed, the simulated clock moves on by itself.
  const paused = await newestMinutes(rows);
  await resume.click();
  await expect(sensor.getByRole('button', { name: 'Pause readings' })).toBeVisible();
  await expect.poll(() => newestMinutes(rows), { timeout: 5000 }).not.toBe(paused);

  expect(errors).toEqual([]);
});

test('The full history keeps an alert that has left the latest readings, and the chart ends are named', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  // Fake timers, so the test can let readings arrive without waiting 1.5 s for each one.
  await page.clock.install();
  await page.goto(ROUTES.gaia46);
  const { sensor, latest, status, trigger, reset } = sensorParts(page);
  await expect(status).toHaveText(NORMAL);

  // A full history: the time axis names its ends by reading, never by elapsed time.
  await page.clock.runFor(HISTORY_LIMIT * TICK_MS);
  const axis = sensor.locator('svg').last();
  await expect(axis.locator('text', { hasText: 'Oldest reading' })).toHaveCount(1);
  await expect(axis.locator('text', { hasText: 'Latest reading' })).toHaveCount(1);
  await expect(sensor.locator('svg text', { hasText: /\b(ago|now)\b/i })).toHaveCount(0);

  // An alert, a reset, then 11 more readings: the alert leaves the latest 10 rows.
  await trigger.click();
  await expect(status).toHaveText(ALERT);
  await reset.click();
  await expect(status).toHaveText(NORMAL);
  await page.clock.runFor(11 * TICK_MS);
  await expect(latest.getByRole('cell', { name: 'Above threshold' })).toHaveCount(0);

  // The full history starts collapsed, opens from the keyboard and still lists the alert.
  const full = sensor.getByRole('table', { name: /^All \d+ simulated readings kept/ });
  await expect(full).toBeHidden();
  await sensor.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(full).toBeVisible();
  await expect(full.locator('tbody tr')).toHaveCount(HISTORY_LIMIT);
  await expect(full.getByRole('cell', { name: 'Above threshold' }).first()).toBeVisible();

  expect(errors).toEqual([]);
});

// TODO(integration): the sensor card lived in the removed 2D Planet gallery. Fixme until it is
// placed in the Planet room; the GAIA-46 page links back to the entrance meanwhile.
test.fixme('The Planet gallery leads to the GAIA-46 sensor and back', async ({ page }) => {
  await page.goto(roomRoute('planet'));
  const entry = page.getByRole('region', { name: 'Street sensor GAIA-46' });
  await expect(entry).toContainText('Simulated data · fictional device');

  await entry.getByRole('link', { name: 'Watch the live sensor' }).click();
  await expect(page).toHaveURL(new RegExp(`${ROUTES.gaia46}$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('GAIA-46, the street that measures itself');

  await page.getByRole('link', { name: 'Back to the sensor in The Planet' }).click();
  await expect(page).toHaveURL(new RegExp(`${roomRoute('planet')}#street-sensor$`));
  await expect(entry).toBeFocused();
});
