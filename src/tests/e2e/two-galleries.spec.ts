import { expect, test, type Locator, type Page } from "@playwright/test";
import { essentialsGallery } from "../../content/galleries/essentials";
import { planetGallery } from "../../content/galleries/planet";
import { ROUTES, galleryRoute } from "../../domain/constants";
import type { Gallery, StrategyId } from "../../domain/types";

// D7 (#21): two sourced galleries through the same room template and Hall registry.
// Completes The Planet and The Essentials by keyboard with different strategies, reloads,
// and checks rooms, atrium progress and the sealed Hall. Assertions read the real content.

const FUTURE_LABEL = "Possible 2046 scenario — not a prediction";

function stationButton(page: Page, label: string, yearLabel: string) {
  return page.getByRole("button", {
    name: new RegExp(`${label} · ${yearLabel}`),
  });
}

function progressStatus(page: Page) {
  return page.getByRole("status").filter({ hasText: "stations visited" });
}

async function openAndCloseByKeyboard(
  page: Page,
  station: Locator,
  title: string,
) {
  await station.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: title })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(station).toBeFocused();
}

async function completeByKeyboard(
  page: Page,
  gallery: Gallery,
  strategy: StrategyId,
) {
  const chosen = gallery.dilemma.options.find(
    (option) => option.id === strategy,
  )!;
  await expect(
    page.getByRole("heading", { level: 1, name: gallery.title }),
  ).toBeVisible();
  const progress = progressStatus(page);
  await expect(progress).toContainText("0 of 3 stations visited");

  await openAndCloseByKeyboard(
    page,
    stationButton(page, "Past", gallery.past.yearLabel),
    gallery.past.title,
  );
  await openAndCloseByKeyboard(
    page,
    stationButton(page, "Present", gallery.present.yearLabel),
    gallery.present.title,
  );
  await openAndCloseByKeyboard(
    page,
    stationButton(page, "Future", "2046"),
    gallery.future.a.exhibit.title,
  );
  await expect(progress).toContainText("3 of 3 stations visited");

  const choose = page.getByRole("button", { name: "Choose a strategy" });
  await choose.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("group", { name: gallery.dilemma.prompt }),
  ).toBeVisible();
  await dialog.getByRole("radio", { name: chosen.label }).check();
  await dialog.getByRole("button", { name: "Confirm strategy" }).focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(progress).toContainText(`Strategy confirmed · ${chosen.label}`);
  await expect(progress).toContainText("Gallery complete");
  return chosen.label;
}

async function expectRoomRestored(
  page: Page,
  gallery: Gallery,
  strategy: StrategyId,
  label: string,
) {
  const progress = progressStatus(page);
  await expect(progress).toContainText("3 of 3 stations visited");
  await expect(progress).toContainText(`Strategy confirmed · ${label}`);
  await expect(progress).toContainText("Gallery complete");
  const scenario = gallery.future[strategy];
  await stationButton(page, "Future", "2046").click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("heading", { name: scenario.exhibit.title }),
  ).toBeVisible();
  await expect(dialog).toContainText(FUTURE_LABEL);
  await expect(dialog).toContainText(scenario.byInvestment.none);
  await dialog.getByRole("button", { name: "Close" }).click();
}

test("two sourced galleries complete by keyboard, survive a reload and keep the Hall sealed", async ({
  page,
}) => {
  // Fresh visit → atrium → The Planet from the atrium.
  // `/` is now the 3D tour: the old site's visit starts at the atrium.
  await page.goto(ROUTES.museum);
  await expect(page).toHaveURL(/\/museum\/$/);
  await page
    .getByRole("navigation", { name: "All galleries" })
    .getByRole("link", { name: planetGallery.title, exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`${galleryRoute("planet")}$`));
  const planetLabel = await completeByKeyboard(page, planetGallery, "b");

  // The Essentials by direct URL, with a different strategy.
  await page.goto(galleryRoute("essentials"));
  await expect(page.getByText("Demo exhibits")).toHaveCount(0);
  const essentialsLabel = await completeByKeyboard(
    page,
    essentialsGallery,
    "c",
  );

  // Reload each room: choice, completion and chosen 2046 exhibit persist.
  await page.reload();
  await expectRoomRestored(page, essentialsGallery, "c", essentialsLabel);
  await page.goto(galleryRoute("planet"));
  await expectRoomRestored(page, planetGallery, "b", planetLabel);

  // Atrium: two of six.
  await page.goto(ROUTES.museum);
  await expect(page.getByText("2 of 6 galleries complete")).toBeVisible();

  // Hall by direct URL: sealed at two of six, listing both chosen paths.
  await page.goto(ROUTES.future);
  await expect(
    page.getByRole("heading", { name: "The Hall of Tomorrow is sealed" }),
  ).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "2",
  );
  await expect(page.getByText(`Path: ${planetLabel}`)).toBeVisible();
  await expect(page.getByText(`Path: ${essentialsLabel}`)).toBeVisible();
  await expect(page.getByRole("main").getByRole("article")).toHaveCount(0);
});
