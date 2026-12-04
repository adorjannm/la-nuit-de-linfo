import { expect, test, type Page } from '@playwright/test';
import { GALLERY_IDS, ROUTES, VISITOR_STORAGE_KEY } from '../../domain/constants';
import type { GalleryId } from '../../domain/types';
import { roomRoute } from '../../features/walkthrough/rooms/chain';
import { createInitialVisitorState } from '../../domain/visitor';
import { TIMELINES } from '../../features/decision/timeline-registry';

// D7 journeys (docs/decision-chamber.md): Hall gate, the visitor's 2046, AURA's original
// 2046 and the comparison, the letter, revising an erasure, and reset.

const SCENARIO = 'Possible 2046 scenario — not a prediction';

/** Erased item index (0–3) per gallery; every gallery visited unless `visited` says otherwise. */
async function seed(
  page: Page,
  {
    erase = {},
    confirmed = false,
    visited = GALLERY_IDS,
  }: { erase?: Partial<Record<GalleryId, number>>; confirmed?: boolean; visited?: readonly GalleryId[] },
) {
  const state = createInitialVisitorState();
  state.started = true;
  for (const id of visited) state.galleries[id].visited = ['past', 'present'];
  for (const [id, index] of Object.entries(erase) as [GalleryId, number][]) {
    state.erasures[id] = TIMELINES[id].items[index].id;
  }
  state.erasuresConfirmed = confirmed;
  await page.goto(ROUTES.privacy);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ] as const);
}

const eraseAll = (index: number) =>
  Object.fromEntries(GALLERY_IDS.map((id) => [id, index])) as Record<GalleryId, number>;

test.describe('Hall of Tomorrow gate', () => {
  test('stays sealed with five of six galleries visited and lists the missing one', async ({ page }) => {
    await seed(page, { visited: GALLERY_IDS.slice(0, 5) });
    await page.goto(ROUTES.future);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Hall of Tomorrow is sealed');
    await expect(page.getByText('5 of 6 galleries visited')).toBeVisible();
    await expect(page.getByText('Room not visited yet')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Visit Exploration' })).toHaveAttribute(
      'href',
      roomRoute('exploration'),
    );

    await page.goto(ROUTES.letter);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your letter from 2046 is sealed');
    await expect(page.getByText('Dear visitor of 2026,')).toHaveCount(0);
  });

  test('stays sealed with six chosen but unconfirmed erasures and links the chamber', async ({ page }) => {
    await seed(page, { erase: eraseAll(1), confirmed: false });
    await page.goto(ROUTES.future);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Hall of Tomorrow is sealed');
    await expect(page.getByText('6 of 6 galleries visited')).toBeVisible();
    await expect(
      page.getByRole('main').getByRole('link', { name: 'Open the Decision Chamber' }).first(),
    ).toHaveAttribute('href', ROUTES.council);
  });
});

test.describe('Hall of Tomorrow', () => {
  test('shows the visitor’s 2046, then reveals and compares AURA’s original', async ({ page }) => {
    await seed(page, { erase: { ...eraseAll(0), 'exploration': 1 }, confirmed: true });
    await page.goto(ROUTES.future);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('The Hall of Tomorrow');

    const yours = main.getByRole('region', { name: 'Your 2046' });
    await expect(yours.getByRole('listitem')).toHaveCount(GALLERY_IDS.length);
    const reusable = TIMELINES['exploration'].items[1];
    const card = yours.getByRole('listitem').filter({ hasText: 'Exploration' });
    await expect(card).toContainText(`Erased: ${reusable.title}`);
    await expect(card).toContainText(reusable.withoutIt2046);
    await expect(card).toContainText(SCENARIO);

    // The original stays hidden until the visitor asks for it.
    const original = TIMELINES['exploration'].original2046;
    await expect(main.getByText(original)).toHaveCount(0);
    await main.getByRole('button', { name: 'Reveal AURA’s original 2046' }).click();
    const heading = main.getByRole('heading', { name: 'AURA’s original 2046' });
    await expect(heading).toBeFocused();
    const compared = main
      .getByRole('region', { name: 'AURA’s original 2046' })
      .getByRole('listitem')
      .filter({ hasText: 'Exploration' });
    await expect(compared).toContainText(original);
    await expect(compared).toContainText(reusable.withoutIt2046);
    await expect(compared).toContainText(`Without ${reusable.title} (${reusable.yearLabel})`);

    await expect(main.getByRole('link', { name: 'Read your letter from 2046' })).toHaveAttribute(
      'href',
      ROUTES.letter,
    );
  });

  test('changing an erasure in the chamber reseals the Hall until it is confirmed again', async ({ page }) => {
    await seed(page, { erase: eraseAll(2), confirmed: true });
    await page.goto(ROUTES.council);
    const megaconstellations = TIMELINES['exploration'].items[3];
    await page.locator(`#erase-${megaconstellations.id}`).check();
    await expect(page.getByRole('button', { name: 'Confirm my six erasures' })).toBeEnabled();

    await page.goto(ROUTES.future);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Hall of Tomorrow is sealed');

    await page.goto(ROUTES.council);
    await page.getByRole('button', { name: 'Confirm my six erasures' }).click();
    await page.getByRole('link', { name: 'Enter the Hall of Tomorrow' }).click();
    await expect(
      page.getByRole('region', { name: 'Your 2046' }).getByRole('listitem').filter({ hasText: 'Exploration' }),
    ).toContainText(`Erased: ${megaconstellations.title}`);
  });
});

test.describe('Letter from 2046', () => {
  test('names the six erased items, prints, and links back to the chamber', async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { printCalls: number }).printCalls = 0;
      window.print = () => {
        (window as unknown as { printCalls: number }).printCalls += 1;
      };
    });
    await seed(page, { erase: eraseAll(3), confirmed: true });
    await page.goto(ROUTES.letter);
    const letter = page.getByRole('article', { name: 'A letter from 2046' });
    await expect(letter).toContainText('Dear visitor of 2026,');
    await expect(letter).toContainText('you erased 6 moments from history');
    for (const id of GALLERY_IDS) await expect(letter).toContainText(TIMELINES[id].items[3].title);
    await expect(letter).toContainText('not a prediction');
    await expect(letter).not.toContainText(/credit/i);
    await expect(letter.locator('footer').getByRole('listitem')).toHaveCount(GALLERY_IDS.length);

    await page.getByRole('button', { name: 'Print or save as PDF' }).click();
    expect(await page.evaluate(() => (window as unknown as { printCalls: number }).printCalls)).toBe(1);
    await expect(
      page.getByRole('link', { name: 'Try another future in the Decision Chamber' }),
    ).toHaveAttribute('href', ROUTES.council);
  });

  test('reset asks for confirmation, then clears the visit and reseals the Hall', async ({ page }) => {
    await seed(page, { erase: eraseAll(0), confirmed: true });
    await page.goto(ROUTES.letter);

    await page.getByRole('button', { name: 'Start a new visit' }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('article', { name: 'A letter from 2046' })).toBeVisible();

    await page.getByRole('button', { name: 'Start a new visit' }).click();
    await page.getByRole('button', { name: 'Yes, clear my visit' }).click();
    await expect(page).toHaveURL(ROUTES.entrance);

    await page.goto(ROUTES.future);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Hall of Tomorrow is sealed');
    await expect(page.getByText('0 of 6 galleries visited')).toBeVisible();
  });
});
