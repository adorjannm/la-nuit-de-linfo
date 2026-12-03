import { expect, test } from '@playwright/test';
import { GALLERY_IDS, ROUTES, STATIONS, VISITOR_STORAGE_KEY, galleryRoute } from '../../domain/constants';
import { createInitialVisitorState } from '../../domain/visitor';

test('default welcome is non-modal, announces once and can be reopened and dismissed with keys', async ({ page }) => {
  await page.goto(ROUTES.entrance);
  const curator = page.getByRole('complementary', { name: 'Museum curator' });
  const launcher = curator.getByRole('button', { name: 'AURA', exact: true });
  await expect(curator.getByRole('heading', { name: 'Welcome, time traveler' })).toBeVisible();
  await expect(curator.getByRole('status')).toContainText('Welcome, time traveler');
  expect(await curator.locator(':focus').count()).toBe(0);

  const explore = page.getByRole('button', { name: 'Explore freely' });
  await explore.focus();
  await expect(launcher).toHaveAttribute('aria-expanded', 'true');
  await expect(explore).toBeFocused();

  await launcher.focus();
  await page.keyboard.press('Tab');
  await expect(curator.getByRole('button', { name: 'Dismiss AURA' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(launcher).toBeFocused();
  await expect(launcher).toHaveAttribute('aria-expanded', 'false');
  await expect(curator.getByRole('status')).toBeEmpty();

  await page.keyboard.press('Enter');
  await expect(curator.getByRole('heading', { name: 'Welcome, time traveler' })).toBeVisible();
  await expect(launcher).toBeFocused();
});

test('Guided respects the cross-route cooldown and Silent persists without hiding manual help', async ({ page }) => {
  await page.clock.install();
  await page.goto(ROUTES.entrance);
  const curator = page.getByRole('complementary', { name: 'Museum curator' });
  const launcher = curator.getByRole('button', { name: 'AURA', exact: true });
  const frequency = curator.getByLabel('AURA frequency');
  const planet = page.getByRole('navigation', { name: 'Floor plan' }).getByRole('link', { name: /^The Planet/ });
  await expect(frequency).toHaveValue('discreet');
  await frequency.selectOption('guided');
  await curator.getByRole('link', { name: 'Go to the atrium' }).click();
  await expect(page).toHaveURL(ROUTES.museum);
  await planet.click();
  await expect(page).toHaveURL(galleryRoute('planet'));
  await expect(launcher).toHaveAttribute('aria-expanded', 'false');

  await page.getByRole('link', { name: 'Atrium', exact: true }).click();
  await expect(page).toHaveURL(ROUTES.museum);
  await page.clock.fastForward(8_100);
  await planet.click();
  await expect(curator.getByRole('heading', { name: 'Welcome to The Planet' })).toBeVisible();
  expect(await curator.locator(':focus').count()).toBe(0);

  await page.reload();
  await expect(frequency).toHaveValue('guided');
  await frequency.selectOption('silent');
  await page.reload();
  await expect(launcher).toBeEnabled();
  await expect(launcher).toHaveAttribute('aria-expanded', 'false');
  await expect(curator.getByRole('status')).toBeEmpty();
  await launcher.click();
  await expect(frequency).toHaveValue('silent');
  await expect(curator.getByRole('heading', { name: 'Welcome to The Planet' })).toBeVisible();
  await curator.getByRole('button', { name: 'Dismiss AURA' }).click();
  await expect(launcher).toHaveAttribute('aria-expanded', 'false');
});

test('AURA explains the Hall gate, reacts to the sixth gallery and greets an unlocked visit', async ({ page }) => {
  await page.goto(ROUTES.future);
  const curator = page.getByRole('complementary', { name: 'Museum curator' });
  const launcher = curator.getByRole('button', { name: 'AURA', exact: true });
  await expect(launcher).toBeEnabled();
  await expect(launcher).toHaveAttribute('aria-expanded', 'false');
  await launcher.click();
  const panel = curator.getByRole('region', { name: 'Finish your collection' });
  await expect(panel.getByText('You’ve completed 0 of 6 galleries.', { exact: false })).toBeVisible();
  await expect(curator.getByRole('link', { name: 'Read your letter' })).toHaveCount(0);

  const state = createInitialVisitorState();
  for (const id of GALLERY_IDS) {
    state.galleries[id] = { visited: [...STATIONS], strategy: 'a', investment: 0 };
  }
  state.galleries.planet.strategy = null;
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ]);
  await page.goto(galleryRoute('planet'));
  await page.getByRole('button', { name: 'Choose a strategy' }).click();
  const decision = page.getByRole('dialog', { name: 'Decision chamber' });
  await decision.getByRole('radio', { name: 'Nuclear renaissance' }).check();
  await decision.getByRole('button', { name: 'Confirm strategy' }).click();
  await expect(curator.getByRole('heading', { name: 'The Hall of Tomorrow is open' })).toBeVisible();
  await curator.getByRole('link', { name: 'Enter the Hall of Tomorrow' }).click();
  await expect(page).toHaveURL(ROUTES.future);
  await page.reload();
  await expect(curator.getByRole('heading', { name: 'Look back from 2046' })).toBeVisible();
  await expect(curator.getByRole('link', { name: 'Read your letter' })).toHaveAttribute('href', ROUTES.letter);
});

test('AURA explains how to recover from an over-budget Council allocation', async ({ page }) => {
  await page.goto(ROUTES.council);
  const state = createInitialVisitorState();
  state.galleries.planet.investment = 100;
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ]);
  await page.reload();

  await page.getByRole('button', { name: '+5 credits to Beyond Earth' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Not enough credits');
  const curator = page.getByRole('complementary', { name: 'Museum curator' });
  await expect(curator.getByRole('heading', { name: 'Free up credits for Beyond Earth' })).toBeVisible();
  await expect(page.getByRole('meter', { name: 'Credits spent' })).toHaveAttribute('aria-valuenow', '100');
});

test('reduced motion keeps the portrait static and blocked storage keeps assistance usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage disabled', 'SecurityError');
      },
    });
  });
  await page.goto(ROUTES.council);
  const curator = page.getByRole('complementary', { name: 'Museum curator' });
  await curator.getByRole('button', { name: 'AURA', exact: true }).click();
  const panel = curator.getByRole('region', { name: 'Plan your museum budget' });
  await expect(panel.getByText('100 of your 100 credits are available.', { exact: false })).toBeVisible();
  await expect(panel.getByText('AURA can keep your frequency setting for this visit only.')).toBeVisible();
  await expect(panel.locator('svg')).toBeVisible();
  expect(await panel.locator('svg').evaluate((svg) =>
    [...svg.querySelectorAll('*')].every((element) => getComputedStyle(element).animationName === 'none'),
  )).toBe(true);

  const frequency = curator.getByLabel('AURA frequency');
  await frequency.selectOption('guided');
  await expect(frequency).toHaveValue('guided');
  const bounds = await panel.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});
