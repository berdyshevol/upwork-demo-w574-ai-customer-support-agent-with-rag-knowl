import { expect, test } from "@playwright/test";
import { askQuestion, seedMockByok } from "./helpers";

// Acceptance criterion 4 (FR6): /admin lists every seeded document and shows every
// question asked in the session.
const DOC_TITLES = ["Refund Policy", "Shipping", "Account & Login", "Billing", "Returns"];

test.describe("admin dashboard", () => {
  test("lists all five seeded knowledge-base documents", async ({ page }) => {
    await page.goto("/admin");

    await expect(page.getByTestId("doc-row")).toHaveCount(DOC_TITLES.length);
    for (const title of DOC_TITLES) {
      await expect(page.getByTestId("doc-row").filter({ hasText: title })).toHaveCount(1);
    }
  });

  test("shows every question asked this session in the activity feed", async ({ page }) => {
    await seedMockByok(page);

    await page.goto("/");
    await askQuestion(page, "How do I request a refund?");
    await askQuestion(page, "How long does shipping take?");

    await page.goto("/admin");

    const feed = page.getByTestId("session-question");
    await expect(feed).toHaveCount(2);
    await expect(feed.filter({ hasText: /refund/i })).toHaveCount(1);
    await expect(feed.filter({ hasText: /shipping/i })).toHaveCount(1);
  });
});
