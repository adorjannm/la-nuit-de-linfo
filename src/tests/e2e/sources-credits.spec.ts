import { expect, test } from '@playwright/test';
import { assets } from '../../content/assets';
import { sources } from '../../content/sources';
import { ROUTES } from '../../domain/constants';
import { PUBLISHED_GALLERIES } from '../../features/sources/published-galleries';
import { OTHER_ROOM, buildSourceIndex, sourceAnchor } from '../../features/sources/source-index';

// Issue #24: both pages render from the shared registries, and links match the records.

test('sources page links every cited source to its exact URL', async ({ page }) => {
  await page.goto(ROUTES.sources);
  await expect(page.getByRole('heading', { level: 1, name: 'Sources' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Facts and scenarios' })).toBeVisible();

  const index = buildSourceIndex(PUBLISHED_GALLERIES, sources);
  expect(index.groups.length).toBeGreaterThan(0);

  // One row per (room, source): a report cited by two rooms appears under both.
  const rooms = [
    ...index.groups.map((g) => ({ room: g.galleryId as string, title: g.galleryTitle, list: g.entries.map((e) => e.source) })),
    ...(index.uncited.length ? [{ room: OTHER_ROOM, title: 'Other references', list: index.uncited }] : []),
  ];
  await expect(page.locator('li[id^="source-"]')).toHaveCount(rooms.reduce((n, r) => n + r.list.length, 0));

  for (const { room, title, list } of rooms) {
    const section = page.getByRole('region', { name: title, exact: true });
    await expect(section.getByRole('heading', { level: 3, name: title, exact: true })).toBeVisible();
    for (const source of list) {
      const item = section.locator(`#${sourceAnchor(room as typeof OTHER_ROOM, source.id)}`);
      await expect(item).toHaveCount(1);
      await expect(item.getByRole('link', { name: source.title, exact: true })).toHaveAttribute('href', source.url);
      await expect(item).toContainText(source.publisher);
    }
  }

  // Every registered source is reachable, and no anchor is reused.
  const ids = await page.locator('li[id^="source-"]').evaluateAll((els) => els.map((el) => el.id));
  expect(new Set(ids).size).toBe(ids.length);
  const covered = new Set(rooms.flatMap((r) => r.list.map((s) => s.id)));
  expect([...covered].sort()).toEqual(Object.keys(sources).sort());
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
