import { expect, test } from "@playwright/test";
import { TOPIC_IDS } from "../../features/tour/contracts";
import { TOPICS } from "../../features/tour/content";
import { computeFuture } from "../../features/tour/domain/future";
import {
  decideAndWalkThrough,
  enterMuseum,
  openTour,
  stage,
  walkThroughDoor,
  walkTo,
  placesList,
} from "./tour-helpers";

// The whole visit, the way a keyboard or screen-reader user does it: through the HUD only.

test.use({ reducedMotion: "reduce" });

test("the whole visit: seven gates, the Hall, the shop, farewell and restart", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await openTour(page);
  await enterMuseum(page);
  await expect(stage(page)).toHaveAttribute("data-room", "entrance");

  await walkThroughDoor(page, TOPIC_IDS[0]);

  const deletions: Partial<Record<(typeof TOPIC_IDS)[number], string>> = {};
  for (const [index, topic] of TOPIC_IDS.entries()) {
    const slot = index % 4;
    await walkTo(page, `item-${slot}`);
    await expect(
      page.getByTestId("exhibit-panel").getByRole("heading", { level: 2 }),
    ).toHaveText(TOPICS[topic].items[slot]!.title);
    // Erase the exhibit just seen; the next room follows (sports leads to the Hall).
    await decideAndWalkThrough(page, slot, TOPIC_IDS[index + 1] ?? "hall");
    deletions[topic] = TOPICS[topic].items[slot]!.id;
  }

  // The Hall: the planet stele names the erased planet item as a cause.
  const report = computeFuture(deletions);
  await walkTo(page, "stele-planet");
  const compare = page.getByTestId("compare-dialog");
  await expect(compare).toBeVisible();
  await expect(compare).toContainText(
    `Because you erased ${TOPICS.planet.items[0]!.title}`,
  );
  await page.keyboard.press("Escape");
  await expect(compare).toBeHidden();

  // The core: both scores and the timeline's name.
  await walkTo(page, "core");
  await expect(compare).toBeVisible();
  await expect(
    compare.getByRole("heading", { name: report.archetype.title }),
  ).toBeVisible();
  await expect(compare).toContainText(String(report.witnessedScore));
  await expect(compare).toContainText(String(report.yourScore));
  await page.keyboard.press("Escape");

  // The shop: sign the guestbook, then leave.
  await walkThroughDoor(page, "shop");
  await walkTo(page, "guestbook");
  const form = page.getByTestId("review-form");
  await form.getByRole("radio", { name: /5 · Unforgettable/ }).check();
  await form.getByRole("textbox").fill("A fine walk through time.");
  await form.getByRole("button", { name: "Sign the guestbook" }).click();
  const guestbook = page.getByTestId("review-dialog");
  await expect(guestbook).toContainText("Thank you");
  // Escape works here too (tour-resilience covers it); this path uses the visible button.
  await guestbook.getByRole("button", { name: "Close" }).click();
  await expect(guestbook).toBeHidden();

  // On a phone the list folds once a place is chosen: open it again, as a visitor would.
  const list = await placesList(page);
  await list.getByTestId("place-exit").click();
  const farewell = page.getByTestId("farewell-dialog");
  await expect(farewell).toBeVisible();
  await farewell.getByTestId("restart-visit").click();
  await expect(page.getByTestId("enter-museum")).toBeVisible();
});
