import { expect, test, type Locator, type Page } from '@playwright/test';
import { ROUTES } from '../../domain/constants';
import {
  CHALLENGE_ENTRIES, TOUR_HREFS,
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

    // A card links its brief, plus its demos and notes only when they exist.
    const expectedLinks = 1 + entry.demos.length + Number(entry.evidenceUrl !== null);
    await expect(card.getByRole('link')).toHaveCount(expectedLinks);
    for (const demo of entry.demos) {
      await expect(card.getByRole('link', { name: demo.label, exact: true })).toHaveAttribute(
        'href',
        demo.href,
      );
    }
  }
});

// The hub now sends juries to the feature inside the 3D tour: the audit desk in the Hall of Tomorrow.
test('the Data Detective link opens the audit desk in the tour by keyboard (#18)', async ({ page }) => {
  const demo = CHALLENGE_ENTRIES.find(({ id }) => id === 'data-detective')?.demos.find(({ href }) => href === TOUR_HREFS.audit);
  if (!demo) throw new Error('The Data Detective entry has no audit desk link');

  await page.goto(ROUTES.challenges);
  const link = page.getByRole('link', { name: demo.label, exact: true });
  await expect(link).toHaveAttribute('href', /at=hall(:|%3A)audit/);
  await tabTo(page, link);
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/at=hall(:|%3A)audit/);
  await expect(page.getByTestId('tour-stage')).toHaveAttribute('data-room', 'hall');
});

test('every demo link opens a page of this site, at its target element', async ({ page }) => {
  for (const { href } of CHALLENGE_ENTRIES.flatMap((entry) => entry.demos)) {
    const response = await page.goto(href);
    expect(response?.status(), href).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    const [, fragment] = href.split('#');
    if (fragment) await expect(page.locator(`[id="${fragment}"]`), href).toBeAttached();
  }
});
