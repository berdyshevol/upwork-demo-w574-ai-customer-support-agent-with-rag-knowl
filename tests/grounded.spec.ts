import { expect, test } from "@playwright/test";
import { askQuestion, assistantMessages, seedMockByok } from "./helpers";

// Acceptance criterion 1 (FR1, FR3, FR4): an in-scope question returns a grounded
// answer with a visible source label.
test.describe("grounded answer + source citation", () => {
  test.beforeEach(async ({ page }) => {
    await seedMockByok(page);
  });

  test("refund question returns a grounded answer citing Refund Policy", async ({ page }) => {
    await page.goto("/");
    await askQuestion(page, "How do I request a refund?");

    const reply = assistantMessages(page).last();
    await expect(reply).toBeVisible();
    await expect(reply).not.toHaveText(/^\s*$/);

    const sources = page.getByTestId("sources").last();
    await expect(sources).toBeVisible();
    await expect(sources).toContainText(/refund policy/i);
  });

  test("billing question cites the Billing document", async ({ page }) => {
    await page.goto("/");
    await askQuestion(page, "What payment methods can I use for billing?");

    await expect(assistantMessages(page).last()).toBeVisible();
    await expect(page.getByTestId("sources").last()).toContainText(/billing/i);
  });
});
