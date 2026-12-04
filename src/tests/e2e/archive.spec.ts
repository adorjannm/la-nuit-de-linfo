import { expect, test, type Locator, type Page } from '@playwright/test';
import { GALLERY_IDS, ROUTES, STATIONS, VISITOR_STORAGE_KEY, galleryRoute } from '../../domain/constants';
import type { AssistanceMode } from '../../domain/types';
import { createInitialVisitorState } from '../../domain/visitor';
import { formatClockTime } from '../../features/challenges/archive/clock';

// D6 Bug dans la matrice: the four archive faults, the field notes and AURA's reaction.

interface SeedOptions {
  assistance?: AssistanceMode;
  allComplete?: boolean;
  planetCredits?: number;
}

/** Stores a started visit. Silent by default, so no AURA panel covers a fault on mobile. */
async function seed(page: Page, { assistance = 'silent', allComplete = false, planetCredits = 0 }: SeedOptions = {}) {
  const state = createInitialVisitorState();
  state.started = true;
  state.preferences.assistance = assistance;
  if (allComplete) {
    for (const id of GALLERY_IDS) state.galleries[id] = { visited: [...STATIONS], strategy: 'a', investment: 0 };
  }
  state.galleries.planet.investment = planetCredits;
  await page.goto(ROUTES.privacy);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ] as const);
}

/** Opens the atrium and waits until stored progress is loaded, so a click can be logged. */
async function openAtrium(page: Page) {
  await page.goto(ROUTES.museum);
  await expect(page.getByText(/of 6 galleries complete/)).toBeVisible();
}

/** Seconds since midnight shown at the end of the archive clock. */
function shownSeconds(text: string | null): number {
  const match = /(\d\d):(\d\d):(\d\d)$/.exec(text?.trim() ?? '');
  if (!match) throw new Error(`The archive clock shows no time: ${text}`);
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}

const logged = 'Logged in your field notes. Open field notes';

/** Computed styles, to check that a spot looks exactly like the text it imitates. */
function looks(locator: Locator, ...properties: string[]) {
  return locator.evaluate(
    (element, names) => names.map((name) => getComputedStyle(element).getPropertyValue(name)),
    properties,
  );
}

test('a plaque catalogued in 1846 is logged from its exhibit and kept in the field notes', async ({ page }) => {
  await seed(page);
  await page.goto(galleryRoute('planet'));
  const exhibit = page.getByRole('dialog');

  // Other plaques carry ordinary 2046 numbers, as plain text.
  await page.getByRole('button', { name: /Past ·/ }).click();
  const ordinary = exhibit.getByText('Archive no. 2046.PL.01');
  await expect(ordinary).toBeVisible();
  await expect(exhibit.getByRole('button', { name: /PL\.01/ })).toHaveCount(0);
  const ordinaryHeight = (await ordinary.boundingBox())?.height;
  await exhibit.getByRole('button', { name: 'Close' }).click();
  await expect(exhibit).toBeHidden();

  await page.getByRole('button', { name: /Present ·/ }).click();
  const spot = exhibit.getByRole('button', { name: '1846.PL.02' });
  // Nothing gives the spot away: same line height as an ordinary plaque, same text cursor.
  await expect(spot).toBeVisible();
  expect((await exhibit.getByText('Archive no. 1846.PL.02').boundingBox())?.height).toBe(ordinaryHeight);
  await expect(spot).toHaveCSS('cursor', 'text');
  await spot.focus();
  await page.keyboard.press('Enter');
  await expect(exhibit.getByRole('status')).toHaveText(logged);
  await expect(spot).toHaveText('1846.PL.02 ✦');
  await spot.click();
  await expect(exhibit.getByRole('status')).toHaveText('Already in your field notes. Open field notes');
  // Logging never closes or replaces the exhibit.
  await expect(exhibit.getByRole('heading', { level: 2 })).toBeVisible();

  await exhibit.getByRole('link', { name: 'Open field notes' }).click();
  await expect(page).toHaveURL(ROUTES.archive);
  await expect(page.getByText('1 of 4 fragments restored')).toBeVisible();
  const card = page.getByRole('article', { name: 'A plaque in The Planet' });
  await expect(card.getByText('· restored')).toBeVisible();
  await page.reload();
  await expect(page.getByText('1 of 4 fragments restored')).toBeVisible();
});

test('the archive clock runs backwards until it is logged, then rests at 20:46:00', async ({ page, request }) => {
  // The static HTML carries a placeholder, so hydration never depends on the visitor's clock.
  expect(await (await request.get(ROUTES.museum)).text()).toContain('--:--:--');

  const start = new Date('2026-12-03T00:00:30');
  await page.clock.install({ time: start });
  await seed(page);
  await openAtrium(page);
  const clock = page.getByRole('button', { name: 'Archive clock' });
  await expect(clock).toHaveText(/^Archive clock · \d\d:\d\d:\d\d$/);
  expect(await looks(clock, 'color')).toEqual(await looks(page.getByText(/credits allocated/), 'color'));
  // Screen readers get the time right after the button, before its status line.
  const following = clock.locator('xpath=following-sibling::*');
  await expect(following.first()).toHaveText(/\d\d:\d\d:\d\d/);
  await expect(following.nth(1)).toHaveAttribute('role', 'status');

  // Freeze time a minute later (the clock crosses midnight), then let exactly three seconds pass.
  await page.clock.pauseAt(new Date(start.getTime() + 60_000));
  const before = shownSeconds(await clock.textContent());
  await page.clock.runFor(3_000);
  await expect(clock).toHaveText(`Archive clock · ${formatClockTime(before - 3)}`);
  await page.clock.resume();

  await clock.click();
  await expect(clock).toHaveText('Archive clock · 20:46:00 ✦');
  await expect(page.getByRole('status').filter({ hasText: 'Logged in your field notes.' })).toHaveText(logged);
  await page.reload();
  await expect(clock).toHaveText('Archive clock · 20:46:00 ✦');
});

test('the floor plan remembers the visitor inside the locked Hall', async ({ page }) => {
  await seed(page);
  await openAtrium(page);
  const plan = page.getByRole('navigation', { name: 'Floor plan' });
  const marker = plan.getByRole('button', { name: 'You were here' });
  await expect(plan.getByRole('link', { name: /Hall of Tomorrow/ })).toHaveCount(0);
  const youAreHere = page.getByText('You are here', { exact: true });
  expect(await looks(marker, 'color', 'font-size')).toEqual(await looks(youAreHere, 'color', 'font-size'));
  // The plan's text cannot be selected, so its cursor is the arrow, like the labels around it.
  await expect(marker).toHaveCSS('cursor', 'default');
  await marker.click();
  await expect(marker).toHaveText('You were here ✦');
  // No room for a sentence in the Hall: the status line is for screen readers and holds no link.
  await expect(plan.getByRole('status')).toHaveText('Logged in your field notes.');
  await expect(plan.getByRole('link', { name: 'Open field notes' })).toHaveCount(0);
});

test('once the Hall is open, the marker waits beside its link until it is found', async ({ page }) => {
  await seed(page, { allComplete: true });
  await openAtrium(page);
  const plan = page.getByRole('navigation', { name: 'Floor plan' });
  const hall = plan.getByRole('link', { name: /Hall of Tomorrow/ });
  const marker = plan.getByRole('button', { name: 'You were here' });
  await expect(hall).toHaveAttribute('href', ROUTES.future);
  await expect(marker).toBeVisible();
  const youAreHere = page.getByText('You are here', { exact: true });
  expect(await looks(marker, 'font-size')).toEqual(await looks(youAreHere, 'font-size'));
  await expect(marker).toHaveCSS('cursor', 'default');

  // The marker sits below the Hall's label (its last line holds the open lock), inside the room.
  const label = await hall.locator('span', { has: page.locator('svg') }).boundingBox();
  const room = await hall.boundingBox();
  const chip = await marker.getByText('You were here', { exact: true }).boundingBox();
  if (!label || !room || !chip) throw new Error('The open Hall is not laid out');
  expect(chip.y).toBeGreaterThanOrEqual(label.y + label.height);
  expect(chip.y + chip.height).toBeLessThanOrEqual(room.y + room.height);

  // By keyboard it comes right after the Hall's link, with a ring as dark as its text on ivory.
  await hall.focus();
  await page.keyboard.press('Tab');
  await expect(marker).toBeFocused();
  await expect(marker).toHaveCSS('outline-style', 'solid');
  expect(await looks(marker, 'outline-color')).toEqual(await looks(marker, 'color'));

  // The rest of the room still opens the Hall: the marker does not catch its clicks.
  await hall.click();
  await expect(page).toHaveURL(ROUTES.future);
  await openAtrium(page);
  await marker.click();
  await expect(marker).toHaveText('You were here ✦');
  await expect(plan.getByRole('status')).toHaveText('Logged in your field notes.');
  await expect(page).toHaveURL(ROUTES.museum);

  // Found: the next visit to the atrium shows the open Hall alone.
  await page.reload();
  await expect(page.getByText(/of 6 galleries complete/)).toBeVisible();
  await expect(hall).toBeVisible();
  await expect(marker).toHaveCount(0);
});

test('the Council ledger is certified in 2047, and logging it moves no credits', async ({ page }) => {
  await seed(page, { planetCredits: 45 });
  await page.goto(ROUTES.council);
  const meter = page.getByRole('meter', { name: 'Credits spent' });
  await expect(meter).toHaveAttribute('aria-valuenow', '45');
  const stamp = page.getByRole('button', { name: /Ledger certified/ });
  await expect(stamp.locator('time')).toHaveAttribute('datetime', '2047-12-03');
  const type = ['color', 'font-family', 'font-size', 'font-weight'];
  expect(await looks(stamp, ...type)).toEqual(await looks(page.getByText('Spent', { exact: true }), ...type));
  await stamp.click();
  await expect(page.getByRole('status').filter({ hasText: 'Logged in your field notes.' })).toHaveText(logged);
  await expect(meter).toHaveAttribute('aria-valuenow', '45');
});

test('field notes restore typed answers in English or French and end with a note at 4 of 4', async ({ page }) => {
  await seed(page);
  await page.goto(ROUTES.archive);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/field notes/);
  await expect(page.getByText('0 of 4 fragments restored')).toBeVisible();

  // Naming the room is not enough: the answer is what the plan says.
  const plan = page.getByRole('article', { name: 'The atrium floor plan' });
  const answer = plan.getByRole('textbox', { name: 'What does the floor plan say, and where?' });
  const restore = plan.getByRole('button', { name: 'Restore' });
  const live = page.getByRole('main').getByRole('status');
  // Record every change of the live region, to hear what a screen reader would hear.
  await live.evaluate((node) => {
    const heard: string[] = [];
    (window as unknown as { heard: string[] }).heard = heard;
    new MutationObserver(() => heard.push(node.textContent ?? '')).observe(node, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  await answer.fill('The Hall of Tomorrow');
  await restore.click();
  await expect(answer).toHaveAttribute('aria-invalid', 'true');
  await expect(answer).toHaveAccessibleDescription(/doesn’t match the archive yet/);
  // The same wrong answer twice is heard twice: the region empties, then fills again.
  const refused = 'Fragment 4: that does not match the archive yet.';
  await expect(live).toHaveText(refused);
  await restore.click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { heard: string[] }).heard))
    .toEqual([refused, '', refused]);
  await answer.fill('It says “You were here”, in the Hall');
  await answer.press('Enter');
  await expect(plan.getByText(/the plan said “You were here”/)).toBeFocused();

  const typed: [RegExp, string][] = [
    [/plaque/, 'Dix-huit cent quarante-six'],
    [/instrument/, 'It runs BACKWARDS!'],
    [/Council/, 'deux mille quarante-sept'],
  ];
  for (const [title, text] of typed) {
    const card = page.getByRole('article', { name: title });
    const input = card.getByRole('textbox');
    await input.fill(text);
    await input.press('Enter');
    await expect(card.getByText('· restored')).toBeVisible();
  }
  await expect(page.getByText('4 of 4 fragments restored')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'A note in your own hand' })).toBeVisible();
  await expect(page.getByText(/You wrote them in 2047/)).toBeVisible();
});

test('AURA answers a find in Discreet and points to the field notes', async ({ page }) => {
  await page.clock.install();
  await seed(page, { assistance: 'discreet' });
  await openAtrium(page);
  const curator = page.getByRole('complementary', { name: 'Museum curator' });
  await expect(curator.getByRole('heading', { name: 'Welcome, time traveler' })).toBeVisible();
  await curator.getByRole('button', { name: 'Dismiss AURA' }).click();
  // Past AURA's eight-second pause between unprompted lines.
  await page.clock.fastForward(8_100);

  await page.getByRole('navigation', { name: 'Floor plan' }).getByRole('button', { name: 'You were here' }).click();
  await expect(curator.getByRole('heading', { name: 'Someone was here before you' })).toBeVisible();
  await curator.getByRole('link', { name: 'Open your field notes' }).click();
  await expect(page).toHaveURL(ROUTES.archive);
  await expect(page.getByText('1 of 4 fragments restored')).toBeVisible();
});
