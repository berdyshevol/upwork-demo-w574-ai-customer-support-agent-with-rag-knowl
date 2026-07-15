import { expect, test } from "@playwright/test";
import { askQuestion, assistantMessages, seedMockByok } from "./helpers";

// Acceptance criterion 2 (FR2, FR3): an off-topic question yields the
// "not in knowledge base" response instead of a hallucinated answer.
test.describe("off-topic guard", () => {
  test.beforeEach(async ({ page }) => {
    await seedMockByok(page);
  });

  test("weather question is refused as not in the knowledge base, with no source", async ({
    page,
  }) => {
    await page.goto("/");
    await askQuestion(page, "What's the weather today?");

    const reply = assistantMessages(page).last();
    await expect(reply).toBeVisible();
    await expect(reply).toContainText(/knowledge base/i);
    // Must not fabricate weather facts.
    await expect(reply).not.toContainText(/sunny|forecast|degrees|°/i);
    // Must not invent a source citation for an unsupported answer.
    await expect(page.getByTestId("sources")).toHaveCount(0);
  });
});
