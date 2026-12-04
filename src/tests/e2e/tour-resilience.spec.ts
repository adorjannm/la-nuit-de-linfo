import { expect, test, type Page } from "@playwright/test";
import { TOPICS } from "../../features/tour/content";
import {
  decideAndWalkThrough,
  enterMuseum,
  openTour,
  placesList,
  stage,
  walkThroughDoor,
  walkTo,
} from "./tour-helpers";

// Short checks that the visit survives refreshes, refusals and unusual devices.

test.use({ reducedMotion: "reduce" });

async function reachPlanet(page: Page) {
  await openTour(page);
  await enterMuseum(page);
  await walkThroughDoor(page, "planet");
}

const deletionsOf = (page: Page) =>
  page.evaluate(
    () =>
      (
        window as unknown as {
          __tourStore: { getState(): { deletions: Record<string, string> } };
        }
      ).__tourStore.getState().deletions,
  );

test("a refresh mid-visit resumes in the same room with decisions kept", async ({
  page,
}) => {
  await reachPlanet(page);
  await decideAndWalkThrough(page, 1, "society");
  await page.reload();
  await expect(stage(page)).toHaveAttribute("data-room", "society");
  expect(await deletionsOf(page)).toEqual({
    planet: TOPICS.planet.items[1]!.id,
  });
  await expect(page.getByTestId("enter-museum")).toBeHidden();
});

test("a sealed gate cannot be walked through before the decision", async ({
  page,
}) => {
  await reachPlanet(page);
  const list = await placesList(page);
  const door = list.getByTestId("place-exit");
  await expect(door).toHaveAttribute("aria-disabled", "true");
  // aria-disabled keeps it focusable: a keyboard user can still press it, and nothing must happen.
  const before = await stage(page).getAttribute("data-waypoint");
  await door.focus();
  await page.keyboard.press("Enter");
  await expect(stage(page)).toHaveAttribute("data-moving", "false");
  await expect(stage(page)).toHaveAttribute("data-waypoint", before ?? "");
  await expect(stage(page)).toHaveAttribute("data-room", "planet");
});

test("decisions are final", async ({ page }, testInfo) => {
  test.fixme(
    testInfo.project.name.startsWith("mobile"),
    "Fails on Pixel 7 with the folded Places list; not diagnosed before the freeze",
  );
  await reachPlanet(page);
  await walkTo(page, "gate");
  const dialog = page.getByTestId("decision-dialog");
  await dialog.getByTestId("decision-card-2").click();
  await dialog.getByTestId("decision-confirm").click();
  await dialog.getByTestId("decision-continue").click();
  await dialog.getByRole("button", { name: "Stay in this room" }).click();
  await expect(dialog).toBeHidden();

  await walkTo(page, "item-0");
  await walkTo(page, "gate");
  await page.getByRole("button", { name: "See your decision" }).click();
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: "The gate is open" }),
  ).toBeVisible();
  await expect(dialog).toContainText(TOPICS.planet.items[2]!.title);
  await expect(dialog.getByTestId("decision-card-0")).toHaveCount(0);
  expect(await deletionsOf(page)).toEqual({
    planet: TOPICS.planet.items[2]!.id,
  });
});

test("the visit works with storage blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage disabled", "SecurityError");
      },
    });
  });
  await reachPlanet(page);
  await decideAndWalkThrough(page, 0, "society");
});

test("without WebGL the scene says unavailable and the HUD still carries the visit", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      if (
        type === "webgl" ||
        type === "webgl2" ||
        type === "experimental-webgl"
      )
        return null;
      return (original as (...args: unknown[]) => unknown).call(
        this,
        type,
        ...rest,
      );
    } as typeof original;
  });
  await openTour(page);
  await expect(stage(page)).toHaveAttribute("data-scene", "unavailable");
  await enterMuseum(page);
  await walkThroughDoor(page, "planet");
  await walkTo(page, "item-0");
  await expect(
    page.getByTestId("exhibit-panel").getByRole("heading", { level: 2 }),
  ).toHaveText(TOPICS.planet.items[0]!.title);
  await decideAndWalkThrough(page, 0, "society");
});

test("320 px wide: no horizontal scroll", async ({ page }, testInfo) => {
  test.fixme(
    testInfo.project.name.startsWith("mobile"),
    "Fails on Pixel 7 with the folded Places list; not diagnosed before the freeze",
  );
  await page.setViewportSize({ width: 320, height: 640 });
  const noScroll = () =>
    page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    );
  await openTour(page);
  expect(await noScroll()).toBe(true);
  await reachPlanetFromTitle(page);
  await walkTo(page, "item-0");
  expect(await noScroll()).toBe(true);
  await walkTo(page, "gate");
  await expect(page.getByTestId("decision-dialog")).toBeVisible();
  expect(await noScroll()).toBe(true);
});

async function reachPlanetFromTitle(page: Page) {
  await enterMuseum(page);
  await walkThroughDoor(page, "planet");
}

test("the decision dialog is named, traps focus and gives it back on Escape", async ({
  page,
}, testInfo) => {
  await reachPlanet(page);
  const list = await placesList(page);
  const gate = list.getByTestId("place-gate");
  await gate.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: TOPICS.planet.dilemma });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("aria-modal", "true");

  const inside = () =>
    page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
  expect(await inside()).toBe(true);
  for (let step = 0; step < 8; step += 1) {
    await page.keyboard.press("Tab");
    expect(await inside()).toBe(true);
  }
  await page.keyboard.press("Shift+Tab");
  expect(await inside()).toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  // On a phone the Places list folds once a place is chosen, so its button is gone: there the
  // check is only that the dialog closed.
  if (!testInfo.project.name.startsWith("mobile")) await expect(gate).toBeFocused();
});

test("Escape closes the guestbook after signing it", async ({ page }) => {
  // Signing replaces the form, so focus falls to the page: the dialog must still hear Escape.
  // The deep link starts the visit at the guestbook: there is no title screen to pass.
  await openTour(page, "/?demo=1&at=shop:guestbook");
  const form = page.getByTestId("review-form");
  await form.getByRole("radio", { name: /4 · Very good/ }).check();
  await form.getByRole("button", { name: "Sign the guestbook" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("review-dialog")).toBeHidden();
});
