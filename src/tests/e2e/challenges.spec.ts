import { expect, test, type Locator, type Page } from '@playwright/test';
import { ROUTES } from '../../domain/constants';
import {
  CHALLENGE_ENTRIES,
  CHALLENGE_STATUS_LABEL,
} from '../../features/challenges/challenge-entries';

// D1 jury hub (#37): /challenges/ lists the five partner challenges and links only what exists.

/** Presses Tab until `target` has focus, which proves it is in the keyboard order. */
async function tabTo(page: Page, target: Locator, maxPresses = 60) {
  for (let presses = 0; presses < maxPresses; presses += 1) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`Not reached after ${maxPresses} Tab presses`);
}

test('lists every partner challenge with a text status and only the links that exist', async ({
  page,
}) => {
  await page.goto(ROUTES.challenges);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Partner challenges');

  for (const entry of CHALLENGE_ENTRIES) {
    const card = page.getByRole('article', { name: entry.officialName, exact: true });
    await expect(card.getByText(CHALLENGE_STATUS_LABEL[entry.status], { exact: true })).toBeVisible();
    // French titles switch the screen reader voice; English ones inherit the page's `en`.
    const heading = card.getByRole('heading', { level: 2 });
    if (entry.officialNameLang) await expect(heading).toHaveAttribute('lang', entry.officialNameLang);
    else await expect(heading).not.toHaveAttribute('lang');
    await expect(
      card.getByRole('link', { name: `Official brief for ${entry.officialName}`, exact: true }),
    ).toHaveAttribute('href', entry.briefUrl);

    const notes = card.getByRole('link', {
      name: `Jury notes on GitHub for ${entry.officialName}`,
      exact: true,
    });
    if (entry.evidenceUrl) await expect(notes).toHaveAttribute('href', entry.evidenceUrl);
    else await expect(notes).toHaveCount(0);

    // A card links its brief, plus its demo and notes only when they exist.
    const expectedLinks = 1 + Number(entry.demo !== null) + Number(entry.evidenceUrl !== null);
    await expect(card.getByRole('link')).toHaveCount(expectedLinks);
    if (entry.demo) {
      await expect(card.getByRole('link', { name: entry.demo.label, exact: true })).toHaveAttribute(
        'href',
        entry.demo.href,
      );
    }
  }
});

test('the Data Detective link opens the inspector by keyboard (#18)', async ({ page }) => {
  const demo = CHALLENGE_ENTRIES.find(({ id }) => id === 'data-detective')?.demo;
  if (!demo) throw new Error('The Data Detective entry has no demo link');

  await page.goto(ROUTES.challenges);
  const link = page.getByRole('link', { name: demo.label, exact: true });
  await expect(link).toHaveAttribute('href', ROUTES.dataDetective);
  await tabTo(page, link);
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(ROUTES.dataDetective);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Scientific Evidence Inspector');
  // The inspector itself rendered: its duplicate-row check is on screen.
  await expect(page.getByText('Duplicate of row 1')).toBeVisible();
});

test('every demo link opens a page of this site', async ({ page }) => {
  for (const { demo } of CHALLENGE_ENTRIES) {
    if (!demo) continue;
    const response = await page.goto(demo.href);
    expect(response?.status(), demo.href).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  }
});
