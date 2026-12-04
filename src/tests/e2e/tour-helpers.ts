import { expect, type Page } from "@playwright/test";

/** Shared steps for the tour specs: every move goes through the HUD, every wait is on a stage hook. */

export const stage = (page: Page) => page.getByTestId("tour-stage");

export async function openTour(page: Page, path = "/") {
  await page.goto(path);
  await expect(stage(page)).toHaveAttribute("data-scene", /ready|unavailable/, {
    timeout: 60_000,
  });
}

export async function enterMuseum(page: Page) {
  await page.getByTestId("enter-museum").click();
  await expect(
    page.getByRole("button", { name: "Places", exact: true }),
  ).toBeVisible();
}

/** Opens the Places list when it is collapsed (narrow screens). */
export async function placesList(page: Page) {
  const list = page.getByTestId("places-list");
  if (!(await list.isVisible())) {
    await page.getByRole("button", { name: "Places", exact: true }).click();
  }
  await expect(list).toBeVisible();
  return list;
}

/**
 * Walks to a waypoint of the current room through the Places list and waits for the arrival.
 * On narrow screens the list starts collapsed and covers the side panel: fold it again, as a phone user does.
 */
export async function walkTo(page: Page, waypoint: string) {
  const narrow = (page.viewportSize()?.width ?? 1280) < 760;
  const list = await placesList(page);
  await list.getByTestId(`place-${waypoint}`).click();
  await expect(stage(page)).toHaveAttribute("data-moving", "false");
  await expect(stage(page)).toHaveAttribute("data-waypoint", waypoint);
  const toggle = page.getByRole("button", { name: "Places", exact: true });
  if (narrow && (await toggle.getAttribute("aria-expanded")) === "true")
    await toggle.click();
}

/** Walks through a door; the store carries the visitor on into the next room. */
export async function walkThroughDoor(page: Page, nextRoom: string) {
  const list = await placesList(page);
  await list.getByTestId("place-exit").click();
  await expect(stage(page)).toHaveAttribute("data-room", nextRoom);
  await expect(stage(page)).toHaveAttribute("data-moving", "false");
}

/** At a topic room's gate: the decision dialog opens; erase the card in `slot` and walk through. */
export async function decideAndWalkThrough(
  page: Page,
  slot: number,
  nextRoom: string,
) {
  const list = await placesList(page);
  await list.getByTestId("place-gate").click();
  const dialog = page.getByTestId("decision-dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByTestId(`decision-card-${slot}`).click();
  await dialog.getByTestId("decision-confirm").click();
  await dialog.getByTestId("decision-continue").click();
  await dialog.getByTestId("walk-through").click();
  await expect(stage(page)).toHaveAttribute("data-room", nextRoom);
  await expect(stage(page)).toHaveAttribute("data-moving", "false");
}
