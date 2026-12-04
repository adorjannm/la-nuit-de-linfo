import { expect, test, type Page } from '@playwright/test';
import { GALLERY_IDS, ROUTES, VISITOR_STORAGE_KEY } from '../../domain/constants';
import type { GalleryId } from '../../domain/types';
import { createInitialVisitorState } from '../../domain/visitor';
import { TIMELINES } from '../../features/decision/timeline-registry';
import { roomRoute } from '../../features/walkthrough/rooms/chain';

/*
 * Decision Chamber (`/council/`, docs/decision-chamber.md) plus the GreenSkill render guard
 * (docs/challenges/greenskill.md): choosing in one gallery must re-render only that gallery's
 * group. The greenskill-analyser browser probe counts React renders through a DevTools hook.
 */
const PROBE = '.claude/skills/greenskill-analyser/scripts/browser-probe.js';
const GROUPS = 'form[aria-label="Erase one moment per gallery"] fieldset';

declare global {
  interface Window {
    __greenskill: { reset(): void; touched(selector: string): number };
  }
}

async function groupsRerenderedBy(page: Page, action: () => Promise<void>): Promise<number> {
  await page.evaluate(() => window.__greenskill.reset());
  await action();
  return page.evaluate((groups) => window.__greenskill.touched(groups), GROUPS);
}

/** Seeds a visit: `visited` galleries' rooms were entered (past and present recorded). */
async function seed(page: Page, visited: readonly GalleryId[]) {
  const state = createInitialVisitorState();
  state.started = true;
  for (const id of visited) state.galleries[id].visited = ['past', 'present'];
  await page.goto(ROUTES.privacy);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ] as const);
}

function radio(page: Page, galleryId: GalleryId, index: number) {
  return page.locator(`#erase-${TIMELINES[galleryId].items[index].id}`);
}

const status = (page: Page) => page.getByRole('region', { name: 'Your choices' });

test.beforeEach(async ({ page }) => {
  await page.addInitScript({ path: PROBE });
});

test('stays closed and links the galleries still to visit', async ({ page }) => {
  await seed(page, GALLERY_IDS.slice(0, 4));
  await page.goto(ROUTES.council);
  await expect(page.getByRole('heading', { name: 'Visit every gallery first' })).toBeVisible();
  await expect(page.getByText('4 of 6 visited.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Visit Exploration' })).toHaveAttribute(
    'href',
    roomRoute('exploration'),
  );
  await expect(page.getByRole('radio')).toHaveCount(0);
  // The archive anomaly stays reachable before the chamber opens.
  await expect(page.getByRole('button', { name: /Ledger certified/ })).toBeVisible();
});

test('erasing needs one item in every gallery, then confirms and opens the Hall', async ({ page }) => {
  await seed(page, GALLERY_IDS);
  await page.goto(ROUTES.council);
  await expect(page.getByRole('heading', { name: 'The Decision Chamber' })).toBeVisible();
  await expect(page.getByRole('radio')).toHaveCount(GALLERY_IDS.length * 4);
  const confirm = page.getByRole('button', { name: 'Confirm my six erasures' });

  for (const id of GALLERY_IDS.slice(0, 5)) await radio(page, id, 1).check();
  await expect(status(page)).toContainText('5 of 6 galleries chosen');
  await expect(status(page)).toContainText('Still to choose: Exploration.');
  await expect(confirm).toBeDisabled();

  // Changing a choice replaces it.
  await radio(page, 'planet', 3).check();
  await expect(radio(page, 'planet', 1)).not.toBeChecked();
  await expect(page.getByText('Erased: ' + TIMELINES.planet.items[3].title)).toBeVisible();

  await radio(page, 'exploration', 0).check();
  await expect(status(page)).toContainText('6 of 6 galleries chosen');
  await confirm.click();
  await expect(page.getByText('Your six erasures are confirmed.')).toBeVisible();

  await page.reload();
  await expect(radio(page, 'planet', 3)).toBeChecked();
  await page.getByRole('link', { name: 'Enter the Hall of Tomorrow' }).click();
  await expect(page).toHaveURL(ROUTES.future);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Hall of Tomorrow');
});

test('choosing in one gallery re-renders only that gallery', async ({ page }) => {
  await seed(page, GALLERY_IDS);
  await page.goto(ROUTES.council);
  await expect(page.getByRole('radio')).toHaveCount(GALLERY_IDS.length * 4);

  const first = await groupsRerenderedBy(page, async () => {
    await radio(page, 'planet', 0).check();
    await expect(status(page)).toContainText('1 of 6');
  });
  const second = await groupsRerenderedBy(page, async () => {
    await radio(page, 'exploration', 2).check();
    await expect(status(page)).toContainText('2 of 6');
  });
  const change = await groupsRerenderedBy(page, async () => {
    await radio(page, 'planet', 1).check();
    await expect(radio(page, 'planet', 1)).toBeChecked();
  });

  expect([first, second, change]).toEqual([1, 1, 1]);
});
