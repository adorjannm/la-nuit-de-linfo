import { expect, test, type Page } from '@playwright/test';
import { GALLERY_IDS, ROUTES, VISITOR_STORAGE_KEY } from '../../domain/constants';
import { createInitialVisitorState } from '../../domain/visitor';
import { TIMELINES } from '../../features/decision/timeline-registry';

/*
 * The Decision Chamber room (openspec/changes/d7-chamber-room): a book in the middle of the room
 * opens the chamber form in a dialog. Without WebGL the visitor arrives at once, so these tests
 * cover the keyboard and no-WebGL path; the 3D walk shares the room machinery tested elsewhere.
 */
const room = '/rooms/chamber/';

function disableWebGL(page: Page) {
  return page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });
}

async function seedAllVisited(page: Page) {
  const state = createInitialVisitorState();
  state.started = true;
  for (const id of GALLERY_IDS) state.galleries[id].visited = ['past', 'present'];
  await page.goto(ROUTES.privacy);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    VISITOR_STORAGE_KEY,
    JSON.stringify({ version: 1, state }),
  ] as const);
}

test('walking to the book opens the chamber form; Escape closes it and the book reopens it', async ({ page }) => {
  await disableWebGL(page);
  await seedAllVisited(page);
  await page.goto(room);
  await expect(page.getByRole('heading', { level: 1, name: 'Decision Chamber' })).toBeVisible();

  await page.getByRole('group', { name: 'Exhibits' }).getByRole('button', { name: /The Book of Time/ }).click();
  const book = page.getByRole('dialog', { name: 'The Book of Time' });
  await expect(book).toBeVisible();
  await expect(book.getByRole('radio')).toHaveCount(GALLERY_IDS.length * 4);
  await expect(book.getByRole('button', { name: 'Close the book' })).toBeFocused();

  const first = TIMELINES.planet.items[2];
  await book.locator(`#erase-${first.id}`).check();
  await page.keyboard.press('Escape');
  await expect(book).toBeHidden();

  await page.getByRole('button', { name: 'Open the book' }).click();
  await expect(book).toBeVisible();
  await expect(book.locator(`#erase-${first.id}`)).toBeChecked();
});

test('the chamber room does not count as a gallery and keeps the form gated', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(room);
  await page.getByRole('group', { name: 'Exhibits' }).getByRole('button', { name: /The Book of Time/ }).click();
  const book = page.getByRole('dialog', { name: 'The Book of Time' });
  await expect(book.getByRole('heading', { name: 'Visit every gallery first' })).toBeVisible();
  await expect(book.getByText('0 of 6 visited.')).toBeVisible();
  await expect(book.getByRole('radio')).toHaveCount(0);
});

test('the chamber leads on to the Hall of Tomorrow', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(room);
  const rooms = page.getByRole('navigation', { name: 'Rooms' });
  await expect(rooms.getByRole('link', { name: /Previous room/ })).toHaveAttribute('href', '/rooms/exploration/');
  await expect(rooms.getByRole('link', { name: /Next room/ })).toHaveAttribute('href', ROUTES.future);
});
