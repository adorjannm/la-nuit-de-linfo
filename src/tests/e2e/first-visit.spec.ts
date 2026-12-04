import { expect, test, type Locator, type Page } from '@playwright/test';
import { planetGallery } from '../../content/galleries/planet';
import { ROUTES, galleryRoute } from '../../domain/constants';
import type { Station } from '../../domain/types';

// D1 integration milestone (#17): one continuous first visit on the static export, from a fresh
// entrance through a completed Planet gallery to the still-sealed Hall. Assertions read the
// real Planet content so a content change cannot leave this journey testing stale copy.

const FUTURE_LABEL = 'Possible 2046 scenario — not a prediction';
const chosen = planetGallery.dilemma.options.find((option) => option.id === 'c')!;
const scenario = planetGallery.future.c;

function stationButton(page: Page, label: string, yearLabel: string) {
  return page.getByRole('button', { name: new RegExp(`${label} · ${yearLabel}`) });
}

async function openByKeyboard(page: Page, station: Locator, title: string) {
  const dialog = page.getByRole('dialog');
  await station.focus();
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('heading', { name: title })).toBeFocused();
  return dialog;
}

async function closeByKeyboard(page: Page, opener: Locator) {
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
}

test('a fresh visitor completes The Planet and the Hall stays sealed at one of six', async ({ page }) => {
  // Fresh visit: entrance → guided tour → atrium.
  await page.goto(ROUTES.entrance);
  await expect(page.getByRole('heading', { name: 'Begin your visit' })).toBeVisible();
  await page.getByRole('button', { name: 'Take the guided tour' }).click();
  await expect(page).toHaveURL(/\/museum\/$/);
  await expect(page.getByText('0 of 6 galleries complete')).toBeVisible();

  // Atrium → Planet.
  await page.getByRole('link', { name: 'Enter The Planet' }).click();
  await expect(page).toHaveURL(new RegExp(`${galleryRoute('planet')}$`));
  await expect(page.getByRole('heading', { level: 1, name: planetGallery.title })).toBeVisible();
  await expect(page.getByText('Demo exhibits')).toHaveCount(0);

  const progress = page.getByRole('status').filter({ hasText: 'stations visited' });
  const stations: Record<Station, Locator> = {
    past: stationButton(page, 'Past', planetGallery.past.yearLabel),
    present: stationButton(page, 'Present', planetGallery.present.yearLabel),
    future: stationButton(page, 'Future', '2046'),
  };
  await expect(progress).toContainText('0 of 3 stations visited');
  await expect(stations.past).toBeEnabled();

  // All three stations by keyboard, with the real exhibits.
  let dialog = await openByKeyboard(page, stations.past, planetGallery.past.title);
  await expect(dialog).toContainText(planetGallery.past.whyItMatters);
  await closeByKeyboard(page, stations.past);

  dialog = await openByKeyboard(page, stations.present, planetGallery.present.title);
  await expect(dialog).toContainText(planetGallery.present.whyItMatters);
  await closeByKeyboard(page, stations.present);

  // Before a choice the future station previews the first strategy.
  dialog = await openByKeyboard(page, stations.future, planetGallery.future.a.exhibit.title);
  await expect(dialog).toContainText(FUTURE_LABEL);
  await closeByKeyboard(page, stations.future);
  await expect(progress).toContainText('3 of 3 stations visited');
  await expect(progress).toContainText('Strategy pending');

  // Confirm a non-default strategy from the real dilemma.
  const choose = page.getByRole('button', { name: 'Choose a strategy' });
  await choose.focus();
  await page.keyboard.press('Enter');
  dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('group', { name: planetGallery.dilemma.prompt })).toBeVisible();
  await dialog.getByRole('radio', { name: chosen.label }).check();
  await dialog.getByRole('button', { name: 'Confirm strategy' }).focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(progress).toContainText(`Strategy confirmed · ${chosen.label}`);
  await expect(progress).toContainText('Gallery complete');

  // The future station now shows the chosen, labelled 2046 scenario at zero investment.
  dialog = await openByKeyboard(page, stations.future, scenario.exhibit.title);
  await expect(dialog).toContainText(FUTURE_LABEL);
  await expect(dialog).toContainText(scenario.remainingChallenge);
  await expect(dialog).toContainText(scenario.byInvestment.none);
  await closeByKeyboard(page, stations.future);

  // Reload: the strategy and the completed gallery persist.
  await page.reload();
  await expect(progress).toContainText('3 of 3 stations visited');
  await expect(progress).toContainText(`Strategy confirmed · ${chosen.label}`);
  await expect(progress).toContainText('Gallery complete');
  await stations.future.click();
  await expect(page.getByRole('dialog').getByRole('heading', { name: scenario.exhibit.title })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();

  await page.getByRole('link', { name: 'Atrium', exact: true }).click();
  await expect(page).toHaveURL(/\/museum\/$/);
  await expect(page.getByText('1 of 6 galleries complete')).toBeVisible();

  // Direct URL to the Hall: sealed at one of six.
  await page.goto(ROUTES.future);
  await expect(page.getByRole('heading', { name: 'The Hall of Tomorrow is sealed' })).toBeVisible();
  await expect(page.getByText('1 of 6 galleries complete')).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  // Strategies no longer shape the future (docs/decision-chamber.md): the seal does not list them.
  await expect(page.getByText(`Path: ${chosen.label}`)).toHaveCount(0);
});
