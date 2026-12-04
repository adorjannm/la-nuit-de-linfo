import { expect, test } from '@playwright/test';
import { assets } from '../../content/assets';
import { ROUTES } from '../../domain/constants';
import { TOPICS } from '../../features/tour/content';

// Both pages render from the shared registries: the tour's content and the asset registry.

test('sources page lists the four exhibits of each of the seven rooms with their source', async ({ page }) => {
  await page.goto(ROUTES.sources);
  await expect(page.getByRole('heading', { level: 1, name: 'Sources' })).toBeVisible();
  await expect(page.getByText('Both 2046s are fiction.')).toBeVisible();

  const rooms = Object.values(TOPICS);
  expect(rooms).toHaveLength(7);
  for (const room of rooms) {
    const section = page.getByRole('region', { name: room.name, exact: true });
    await expect(section.getByRole('heading', { level: 2, name: room.name, exact: true })).toBeVisible();
    await expect(section.getByRole('listitem')).toHaveCount(room.items.length);
    for (const item of room.items) {
      const row = section.locator(`[id="${item.id}"]`);
      await expect(row).toContainText(`${item.yearLabel} · ${item.title}`);
      await expect(row).toContainText(item.sourceNote);
    }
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
