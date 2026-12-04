import { expect, test as base, type Locator, type Page } from '@playwright/test';
import { ROUTES, VISITOR_STORAGE_KEY, galleryRoute } from '../../domain/constants';
import type { VisitorState } from '../../domain/types';

const room = '/museum/ferencvaros/';
const unavailable = '3D is unavailable on this device.';

const test = base.extend({
  launchOptions: [async ({ browserName, launchOptions }, use) => {
    const args = launchOptions.args ?? [];
    const softwareRendering = browserName === 'chromium' && !args.some((arg) => arg.startsWith('--use-angle='));
    await use(softwareRendering
      ? { ...launchOptions, args: [...args, '--use-gl=angle', '--use-angle=swiftshader'] }
      : launchOptions);
  }, { scope: 'worker' }],
});

async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });
}

function exhibitButton(page: Page) {
  return page.getByRole('button', { name: 'Open exhibit', exact: true });
}

async function openWithKeyboard(page: Page, name: string) {
  const station = page.getByRole('button', { name: `Walk to ${name}`, exact: true });
  await expect(station).toBeEnabled();
  await station.press('Enter');
  await expect(station).toHaveAttribute('aria-pressed', 'true');
  await exhibitButton(page).press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

async function activate(locator: Locator, touch: boolean) {
  if (touch) await locator.tap();
  else await locator.click();
}

test('the Atrium bonus room has a keyboard tour and distinguishes history from fiction without WebGL', async ({ page }) => {
  await disableWebGL(page);
  await page.goto(ROUTES.museum);
  const entry = page.getByRole('link', { name: 'Explore Ferencváros', exact: true });
  await expect(entry).toHaveAttribute('href', room);
  await entry.press('Enter');
  await expect(page).toHaveURL(room);
  await expect(page.getByRole('heading', { name: 'Ferencváros', level: 1, exact: true })).toBeVisible();
  await expect(page.getByText(unavailable)).toBeVisible({ timeout: 15_000 });

  const origins = await openWithKeyboard(page, 'Origins');
  await expect(origins).toContainText('3 May 1899');
  await expect(origins.getByRole('link').first()).toHaveAttribute('href', /^https:\/\//);
  await expect.poll(() => origins.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(origins).toHaveCount(0);
  await expect(exhibitButton(page)).toBeFocused();

  const europe = await openWithKeyboard(page, 'European nights');
  await expect(europe).toContainText(/UEFA Champions League/);
  await expect(europe).toContainText('1995/96');
  await expect(europe).toContainText('2020/21');
  await expect(europe.getByRole('link').first()).toHaveAttribute('href', /^https:\/\//);
  await page.keyboard.press('Escape');

  await expect(page.getByRole('button', { name: 'Walk to Ten titles', exact: true })).toContainText('Fictional future');
  const future = await openWithKeyboard(page, 'Ten titles');
  await expect(future).toContainText('Fictional future');
  await expect(future).toContainText('Mekk Úr');
  const streak = future.getByRole('list', { name: 'Ten consecutive titles' });
  await expect(streak).toHaveJSProperty('tagName', 'OL');
  await expect(streak.getByRole('listitem')).toHaveText([
    /\b2036\/37\b/, /\b2037\/38\b/, /\b2038\/39\b/, /\b2039\/40\b/, /\b2040\/41\b/,
    /\b2041\/42\b/, /\b2042\/43\b/, /\b2043\/44\b/, /\b2044\/45\b/, /\b2045\/46\b/,
  ], { useInnerText: true });
});

test('pointer or touch opens the football exhibit and transitions to first person with WebGL', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(room);
  const stage = page.getByTestId('walkthrough-stage');
  const canvas = stage.and(page.locator('[data-view]')).locator('canvas[data-engine]');
  const fallback = page.getByText(unavailable);
  await expect(canvas.or(fallback).first()).toBeVisible({ timeout: 15_000 });
  const hasWebGL = await canvas.isVisible();
  if (!hasWebGL) {
    testInfo.annotations.push({ type: 'WebGL2 unavailable', description: 'Exercised pointer or touch through the HTML fallback.' });
  }
  const recordedViews = hasWebGL ? await stage.evaluateHandle((element) => {
    const views = [element.getAttribute('data-view')];
    function record(value: string | null) {
      if (value !== views.at(-1)) views.push(value);
    }
    const observer = new MutationObserver((changes) => {
      for (const change of changes) record(change.oldValue);
      record(element.getAttribute('data-view'));
    });
    observer.observe(element, { attributeFilter: ['data-view'], attributeOldValue: true });
    return () => {
      observer.disconnect();
      return views;
    };
  }) : null;

  const touch = Boolean(testInfo.project.use.hasTouch);
  const europe = page.getByRole('button', { name: 'Walk to European nights', exact: true });
  // The entrance camera points down the aisle at the central European nights display.
  await activate(hasWebGL ? canvas : europe, touch);
  await expect(europe).toHaveAttribute('aria-pressed', 'true');
  if (recordedViews) {
    await expect(stage).toHaveAttribute('data-view', 'first-person');
    expect(await recordedViews.evaluate((finish) => finish())).toEqual(['third-person', 'transitioning', 'first-person']);
    await recordedViews.dispose();
  }
  if (touch && hasWebGL) {
    const canvasBounds = await canvas.boundingBox();
    const promptBounds = await exhibitButton(page).boundingBox();
    if (!canvasBounds || !promptBounds) throw new Error('Expected the scene and exhibit button to be visible.');
    expect(promptBounds.y).toBeGreaterThanOrEqual(canvasBounds.y + canvasBounds.height);
  }
  await activate(exhibitButton(page), touch);
  await expect(page.getByRole('dialog')).toContainText('2020/21');
});

test('bonus exhibits leave the six-gallery visit progress intact', async ({ page }) => {
  await disableWebGL(page);
  const planet = galleryRoute('planet');
  const progress = page.getByRole('status').filter({ hasText: 'stations visited' });
  const savedProgress = () => page.evaluate((key) => {
    const saved = localStorage.getItem(key);
    const visitor: { state: Pick<VisitorState, 'galleries'> } | null = saved ? JSON.parse(saved) : null;
    return visitor?.state.galleries;
  }, VISITOR_STORAGE_KEY);
  await page.goto(planet);
  await page.getByRole('button', { name: /Past · 2010–2019/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(progress).toContainText('1 of 3 stations visited');
  const before = await savedProgress();
  expect(before).toMatchObject({ planet: { visited: ['past'] } });

  await page.goto(room);
  await expect(page.getByText(unavailable)).toBeVisible({ timeout: 15_000 });
  await openWithKeyboard(page, 'Ten titles');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await savedProgress()).toEqual(before);

  await page.goto(planet);
  await expect(progress).toContainText('1 of 3 stations visited');
  await page.goto(ROUTES.museum);
  await expect(page.getByText('0 of 6 galleries complete')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Enter the Hall of Tomorrow' })).toHaveCount(0);
});
