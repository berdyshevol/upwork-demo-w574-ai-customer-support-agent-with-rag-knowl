import { expect, test } from "@playwright/test";
import { collectConsoleErrors, seedMockByok } from "./helpers";

// Acceptance criterion 5 (FR1, FR6): the app is usable at 375px and desktop with
// no console errors, on both the chat and admin routes.
const SIZES = [
  { name: "mobile", width: 375, height: 812 },
  { name: "desktop", width: 1280, height: 800 },
];

for (const size of SIZES) {
  test(`no console errors on chat + admin at ${size.name} (${size.width}px)`, async ({ page }) => {
    await seedMockByok(page);
    const errors = collectConsoleErrors(page);
    await page.setViewportSize({ width: size.width, height: size.height });

    await page.goto("/");
    await expect(page.getByRole("link", { name: "Admin" })).toBeVisible();
    // No horizontal overflow at the narrow breakpoint.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    await page.goto("/admin");
    await expect(page.getByRole("link", { name: "Chat" })).toBeVisible();

    expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
  });
}
