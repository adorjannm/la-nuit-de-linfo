import { expect, test } from '@playwright/test';
import { assets } from '../../content/assets';
import { sources } from '../../content/sources';
import { ROUTES } from '../../domain/constants';
import { PUBLISHED_GALLERIES } from '../../features/sources/published-galleries';
import { buildSourceIndex } from '../../features/sources/source-index';

// Issue #24: both pages render from the shared registries, and links match the records.

test('sources page links every cited source to its exact URL', async ({ page }) => {
  await page.goto(ROUTES.sources);
  await expect(page.getByRole('heading', { level: 1, name: 'Sources' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Facts and scenarios' })).toBeVisible();

  const index = buildSourceIndex(PUBLISHED_GALLERIES, sources);
  expect(index.groups.length).toBeGreaterThan(0);
  for (const group of index.groups) {
    await expect(page.getByRole('heading', { level: 3, name: group.galleryTitle })).toBeVisible();
  }
  // Every registered source appears once, whether a listed room cites it or not.
  await expect(page.locator('li[id^="source-"]')).toHaveCount(Object.keys(sources).length);
  for (const source of Object.values(sources)) {
    const item = page.locator(`#source-${source.id}`);
    await expect(item.getByRole('link', { name: source.title, exact: true })).toHaveAttribute('href', source.url);
    await expect(item).toContainText(source.publisher);
  }
});

test('credits page matches the asset registry', async ({ page }) => {
  await page.goto(ROUTES.credits);
  await expect(page.getByRole('heading', { level: 1, name: 'Credits' })).toBeVisible();

  const registered = Object.values(assets);
  if (registered.length === 0) {
    await expect(page.getByText('No third-party media is used yet.')).toBeVisible();
    return;
  }
  for (const asset of registered) {
    const row = page.locator(`#asset-${asset.id}`);
    await expect(row).toContainText(asset.title);
    await expect(row).toContainText(asset.author);
    await expect(row.getByRole('link', { name: /Original source/ })).toHaveAttribute('href', asset.sourceUrl);
    await expect(row).toContainText(asset.license);
  }
});
