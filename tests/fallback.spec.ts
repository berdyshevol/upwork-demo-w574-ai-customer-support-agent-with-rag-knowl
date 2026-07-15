import { expect, test } from "@playwright/test";
import { askQuestion, assistantMessages, clearByok } from "./helpers";

// Acceptance criterion 3 (FR7): with NO API key, the app still returns a coherent
// retrieval-based answer — no crash, no blank screen.
test.describe("no-key retrieval fallback", () => {
  test.beforeEach(async ({ page }) => {
    await clearByok(page);
  });

  test("shipping question is answered from the knowledge base without a key", async ({ page }) => {
    await page.goto("/");
    await askQuestion(page, "How long does shipping take?");

    const reply = assistantMessages(page).last();
    await expect(reply).toBeVisible();
    await expect(reply).toContainText(/business days|shipping/i);
    // A grounded fallback still cites its source.
    await expect(page.getByTestId("sources").last()).toContainText(/shipping/i);
    // The app stays usable — the input is still there for the next question.
    await expect(page.getByTestId("chat-input")).toBeVisible();
  });
});
