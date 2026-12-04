import { expect, test, type Locator, type Page } from '@playwright/test';
import { GALLERY_IDS, ROUTES, STATIONS, VISITOR_STORAGE_KEY } from '../../domain/constants';
import type { AssistanceMode } from '../../domain/types';
import { createInitialVisitorState } from '../../domain/visitor';
import { formatClockTime } from '../../features/challenges/archive/clock';
import { TIMELINES } from '../../features/decision/timeline-registry';
import { roomRoute } from '../../features/walkthrough/rooms/chain';

// D6 Bug dans la matrice: the four archive faults, the field notes and AURA's reaction.
//
// TODO(integration): the plaque, the archive clock and the floor plan lived in the removed 2D
// gallery and atrium pages. Their tests are fixme until the faults are placed in the rooms; they
// already point at the Planet room, where the clue cards send the visitor for now.
const FAULT_ROOM = roomRoute('planet');

interface SeedOptions {
  assistance?: AssistanceMode;
  /** Every gallery visited and six erasures confirmed: the Hall is open. */
  allComplete?: boolean;
  /** Erased item index (0–3) in The Planet, unconfirmed. */
  planetErasure?: number;
}

/** Stores a started visit. Silent by default, so no AURA panel covers a fault on mobile. */
async function seed(page: Page, { assistance = 'silent', allComplete = false, planetErasure }: SeedOptions = {}) {
  const state = createInitialVisitorState();
  state.started = true;
  state.preferences.assistance = assistance;
  if (allComplete) {
    for (const id of GALLERY_IDS) {
      state.galleries[id] = { visited: [...STATIONS], strategy: null, investment: 0 };
      state.erasures[id] = TIMELINES[id].items[0].id;
    }
    state.erasuresConfirmed = true;
  }
  if (planetErasure !== undefined) state.erasures.planet = TIMELINES.planet.items[planetErasure].id;
  await page.goto(ROUTES.privacy);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ] as const);
}

/** Opens the room holding the faults, so a click can be logged. */
async function openFaultRoom(page: Page) {
  await page.goto(FAULT_ROOM);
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

test.fixme('a plaque catalogued in 1846 is logged from its exhibit and kept in the field notes', async ({ page }) => {
  await seed(page);
  await page.goto(FAULT_ROOM);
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

test.fixme('the archive clock runs backwards until it is logged, then rests at 20:46:00', async ({ page, request }) => {
  // The static HTML carries a placeholder, so hydration never depends on the visitor's clock.
  expect(await (await request.get(FAULT_ROOM)).text()).toContain('--:--:--');

  const start = new Date('2026-12-03T00:00:30');
  await page.clock.install({ time: start });
  await seed(page);
  await openFaultRoom(page);
  const clock = page.getByRole('button', { name: 'Archive clock' });
  await expect(clock).toHaveText(/^Archive clock · \d\d:\d\d:\d\d$/);
  expect(await looks(clock, 'color')).toEqual(
    await looks(page.getByText('When all six are visited, the Decision Chamber opens.'), 'color'),
  );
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

test.fixme('the floor plan remembers the visitor inside the locked Hall until the Hall opens', async ({ page }) => {
  await seed(page);
  await openFaultRoom(page);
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

  await seed(page, { allComplete: true });
  await openFaultRoom(page);
  await expect(plan.getByRole('link', { name: /Hall of Tomorrow/ })).toHaveAttribute('href', ROUTES.future);
  await expect(plan.getByRole('button', { name: 'You were here' })).toHaveCount(0);
});

test('the Decision Chamber ledger is certified in 2047, and logging it changes no choice', async ({ page }) => {
  await seed(page, { planetErasure: 2 });
  await page.goto(ROUTES.council);
  await expect(page.getByRole('heading', { name: 'The Decision Chamber' })).toBeVisible();
  const stamp = page.getByRole('button', { name: /Ledger certified/ });
  await expect(stamp.locator('time')).toHaveAttribute('datetime', '2047-12-03');
  await stamp.click();
  await expect(page.getByRole('status').filter({ hasText: 'Logged in your field notes.' })).toHaveText(logged);
  const erasures = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? 'null')?.state.erasures,
    VISITOR_STORAGE_KEY,
  );
  expect(erasures).toEqual({ planet: TIMELINES.planet.items[2].id });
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
  await expect(plan.getByText(/Inside the locked Hall of Tomorrow/)).toBeFocused();

  const typed: [RegExp, string][] = [
    [/plaque/, 'Dix-huit cent quarante-six'],
    [/instrument/, 'It runs BACKWARDS!'],
    [/Decision Chamber/, 'deux mille quarante-sept'],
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

test.fixme('AURA answers a find in Discreet and points to the field notes', async ({ page }) => {
  await page.clock.install();
  await seed(page, { assistance: 'discreet' });
  await openFaultRoom(page);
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
