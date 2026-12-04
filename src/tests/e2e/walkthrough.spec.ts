import { expect, test as base, type Locator, type Page } from '@playwright/test';
import { galleryRoute } from '../../domain/constants';

const planet = galleryRoute('planet');
const walkthrough = '/museum/planet/walkthrough/';
const unavailable = '3D is unavailable on this device.';

const test = base.extend({
  launchOptions: [async ({ browserName, launchOptions }, use) => {
    // The usual headless Chromium project uses software WebGL. Firefox and WebKit
    // must use their own renderer and may expose only the HTML fallback.
    const args = launchOptions.args ?? [];
    const softwareRendering = browserName === 'chromium' && !args.some((arg) => arg.startsWith('--use-angle='));
    await use(softwareRendering
      ? { ...launchOptions, args: [...args, '--use-gl=angle', '--use-angle=swiftshader'] }
      : launchOptions);
  }, { scope: 'worker' }],
});

async function openWebGLWalkthrough(page: Page) {
  await page.goto(walkthrough);
  const stage = page.getByTestId('walkthrough-stage');
  const canvas = stage.and(page.locator('[data-view]')).locator('canvas[data-engine]');
  const fallback = page.getByText(unavailable);
  await expect(canvas.or(fallback).first()).toBeVisible({ timeout: 15_000 });
  test.skip(await fallback.isVisible(), 'WebGL2 is unavailable on this renderer; the HTML fallback has separate coverage.');
  expect(await canvas.evaluate((element) =>
    element instanceof HTMLCanvasElement && element.getContext('webgl2') !== null,
  )).toBe(true);
  await expect(stage).toHaveAttribute('data-view', 'third-person');
  return { stage, canvas };
}

async function activate(button: Locator, touch: boolean) {
  if (touch) await button.tap();
  else await button.click();
}

async function observeCameraViews(stage: Locator, redirectTo?: string) {
  return stage.evaluateHandle((element, station) => {
    const views = [element.getAttribute('data-view')];
    const stage = element as HTMLElement;
    const entranceTop = stage.offsetTop;
    let stageMoved = false;
    let redirected = false;
    function record(value: string | null) {
      if (value !== views.at(-1)) views.push(value);
    }

    const observer = new MutationObserver((changes) => {
      for (const change of changes) record(change.oldValue);
      record(element.getAttribute('data-view'));
      stageMoved ||= stage.offsetTop !== entranceTop;
      if (station && !redirected && views.at(-1) === 'transitioning') {
        const button = document.querySelector<HTMLButtonElement>(`button[aria-label="Walk to ${station}"]`);
        if (button && !button.disabled) {
          redirected = true;
          button.click();
        }
      }
    });
    observer.observe(element, {
      attributes: true,
      attributeFilter: ['data-view'],
      attributeOldValue: true,
    });
    return {
      finish() {
        observer.disconnect();
        return { views, redirected, stageMoved };
      },
    };
  }, redirectTo);
}

test('Planet walkthrough works by keyboard without WebGL and shares gallery progress', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });

  await page.goto(planet);
  const entry = page.getByRole('link', { name: 'Try the 3D walkthrough' });
  await expect(entry).toHaveAttribute('href', walkthrough);
  await entry.click();
  await expect(page).toHaveURL(walkthrough);
  await expect(page.getByText(unavailable)).toBeVisible();

  const progress = page.getByRole('status').filter({ hasText: 'stations visited' });
  await expect(progress).toContainText('0 of 3 stations visited');
  await page.getByRole('button', { name: 'Walk to Past' }).press('Enter');
  await expect(page.getByText('Arrived at the Past station')).toBeVisible();
  await expect(page.getByTestId('walkthrough-stage')).not.toHaveAttribute('data-view', 'transitioning');
  await expect(progress).toContainText('0 of 3 stations visited');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  const open = page.getByRole('button', { name: 'Open exhibit', exact: true });
  await open.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'The Rise of Solar Energy' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(progress).toContainText('1 of 3 stations visited');

  await page.goto(planet);
  await expect(progress).toContainText('1 of 3 stations visited');
});

test('the first animated walk switches to first person and subsequent walks keep it', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const { stage, canvas } = await openWebGLWalkthrough(page);
  const touch = Boolean(testInfo.project.use.hasTouch);
  const firstTrip = await observeCameraViews(stage);
  // The Present plinth sits right of the centre aisle in the entrance view.
  const plinth = await canvas.boundingBox();
  if (!plinth) throw new Error('Expected the walkthrough canvas to have bounds.');
  const position = { x: plinth.width * 0.66, y: plinth.height * 0.52 };
  if (touch) await canvas.tap({ position });
  else await canvas.click({ position });
  await expect(page.getByText('Arrived at the Present station')).toBeVisible();
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  expect(await firstTrip.evaluate((recording) => recording.finish())).toMatchObject({
    views: ['third-person', 'transitioning', 'first-person'],
    stageMoved: false,
  });
  await firstTrip.dispose();

  await expect(page.getByTestId('reduced-motion-notice')).toHaveCount(0);

  const nextTrip = await observeCameraViews(stage);
  await activate(page.getByRole('button', { name: 'Walk to Present' }), touch);
  await expect(page.getByText('Arrived at the Present station')).toBeVisible();
  await activate(page.getByRole('button', { name: 'Walk to Future' }), touch);
  await expect(page.getByText('At the Future arch')).toBeVisible();
  expect((await nextTrip.evaluate((recording) => recording.finish())).views).toEqual(['first-person']);
  await nextTrip.dispose();

  await activate(page.getByRole('button', { name: 'Open exhibit', exact: true }), touch);
  await expect(page.getByRole('dialog')).toContainText('Possible 2046 scenario');
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  await page.reload();
  await expect(stage).toHaveAttribute('data-view', 'third-person');
  await expect(page.getByRole('status').filter({ hasText: 'stations visited' }))
    .toContainText('1 of 3 stations visited');
});

test('a change of station during the camera transition uses the latest choice', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const { stage } = await openWebGLWalkthrough(page);
  const history = await observeCameraViews(stage, 'Future');
  await page.getByRole('button', { name: 'Walk to Past' }).press('Enter');
  await expect(page.getByText('At the Future arch')).toBeVisible();
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  expect(await history.evaluate((recording) => recording.finish())).toMatchObject({
    views: ['third-person', 'transitioning', 'first-person'],
    redirected: true,
  });
  await history.dispose();
});

test('reduced motion goes directly from third person to the station view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { stage } = await openWebGLWalkthrough(page);
  const history = await observeCameraViews(stage);
  await page.getByRole('button', { name: 'Walk to Past' }).press('Enter');
  await expect(page.getByText('Arrived at the Past station')).toBeVisible();
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  expect((await history.evaluate((recording) => recording.finish())).views)
    .toEqual(['third-person', 'first-person']);
  await history.dispose();
});

test('a WebGL context lost during travel leaves the exhibit available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const { stage, canvas } = await openWebGLWalkthrough(page);
  const canLoseContext = await canvas.evaluate((element) =>
    element instanceof HTMLCanvasElement &&
    Boolean(element.getContext('webgl2')?.getExtension('WEBGL_lose_context')),
  );
  test.skip(!canLoseContext, 'This renderer cannot simulate losing a WebGL context.');

  await page.getByRole('button', { name: 'Walk to Past' }).press('Enter');
  await expect(stage).toHaveAttribute('data-view', 'transitioning');
  await canvas.evaluate((element) => {
    if (element instanceof HTMLCanvasElement) {
      element.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    }
  });

  await expect(page.getByText(unavailable)).toBeVisible();
  await expect(page.getByText('Arrived at the Past station')).toBeVisible();
  await page.getByRole('button', { name: 'Open exhibit', exact: true }).press('Enter');
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'The Rise of Solar Energy' })).toBeVisible();
});

test('dragging the first-person view turns the camera and keeps the selected station', async ({ page, browserName }, testInfo) => {
  const { stage, canvas } = await openWebGLWalkthrough(page);
  const touch = Boolean(testInfo.project.use.hasTouch);
  await activate(page.getByRole('button', { name: 'Walk to Present' }), touch);
  await expect(stage).toHaveAttribute('data-view', 'first-person');

  await canvas.scrollIntoViewIfNeeded();
  const before = await canvas.screenshot({ scale: 'css' });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Expected the walkthrough canvas to have bounds.');
  const x = bounds.x + bounds.width * 0.4;
  const y = bounds.y + bounds.height * 0.4;
  const distance = bounds.width * 0.25;
  if (touch && browserName === 'chromium') {
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let step = 1; step <= 4; step++) {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x + (distance * step) / 4, y }],
      });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance, y, { steps: 6 });
    await page.mouse.up();
  }

  await expect.poll(async () => !(await canvas.screenshot({ scale: 'css' })).equals(before)).toBe(true);
  await expect(stage).toHaveAttribute('data-view', 'first-person');
  await expect(page.getByText('Arrived at the Present station')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('reduced motion explains why the visitor moves instantly', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWebGLWalkthrough(page);
  await expect(page.getByTestId('reduced-motion-notice')).toContainText('Reduced motion is on');

  const walk = page.getByRole('button', { name: 'Walk to Past' });
  if (testInfo.project.use.hasTouch) {
    await walk.tap();
  } else {
    await walk.click();
  }
  await expect(page.getByText('Arrived at the Past station')).toBeVisible();
});

test('the room links lead to the neighbouring rooms, next on the left and previous on the right', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(walkthrough);
  const rooms = page.getByRole('navigation', { name: 'Rooms' });
  const next = rooms.getByRole('link', { name: /Next room/ });
  const previous = rooms.getByRole('link', { name: /Previous room/ });
  await expect(previous).toHaveAttribute('href', '/museum/');
  const [nextBox, previousBox] = await Promise.all([next.boundingBox(), previous.boundingBox()]);
  if (!nextBox || !previousBox) throw new Error('Room links did not render');
  expect(nextBox.x).toBeLessThan(previousBox.x);

  await next.click();
  await expect(page).toHaveURL('/museum/essentials/walkthrough/');
  await expect(page.getByRole('heading', { level: 1, name: 'The Essentials' })).toBeVisible();
  await expect(rooms.getByRole('link', { name: /Previous room/ })).toHaveAttribute('href', walkthrough);
  await expect(rooms.getByRole('link', { name: /Next room/ })).toHaveAttribute('href', '/future/');
});

test('with the scene animating, the next-room link walks through the door first', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openWebGLWalkthrough(page);
  await page.getByRole('navigation', { name: 'Rooms' }).getByRole('link', { name: /Next room/ }).click();
  await expect(page.getByText('Walking to The Essentials')).toBeVisible();
  await expect(page).toHaveURL('/museum/essentials/walkthrough/', { timeout: 15_000 });
});

test('the stage is the page on wide screens and stacks on narrow ones', async ({ page }, testInfo) => {
  await page.goto(walkthrough);
  // Layout only: the stage renders before (and without) WebGL, so this does not wait for the canvas.
  const stage = page.getByTestId('walkthrough-stage');
  await expect(stage).toBeVisible();
  const viewport = page.viewportSize();
  const box = await stage.boundingBox();
  const title = await page.getByRole('heading', { level: 1, name: 'The Planet' }).boundingBox();
  const rail = await page.getByRole('group', { name: 'Station controls' }).boundingBox();
  if (!viewport || !box || !title || !rail) throw new Error('Walkthrough layout did not render');

  // Full bleed at every size.
  expect(Math.round(box.width)).toBe(viewport.width);

  if (testInfo.project.use.isMobile) {
    // Narrow: title above the stage, station rail below it, nothing over the scene.
    expect(title.y + title.height).toBeLessThanOrEqual(box.y);
    expect(rail.y).toBeGreaterThanOrEqual(box.y + box.height);
  } else {
    // Wide: the stage fills the viewport below the header, with the title and rail over it.
    expect(box.y + box.height).toBeGreaterThanOrEqual(viewport.height - 2);
    expect(title.y).toBeGreaterThan(box.y);
    expect(rail.y + rail.height).toBeLessThanOrEqual(box.y + box.height);
  }
});
