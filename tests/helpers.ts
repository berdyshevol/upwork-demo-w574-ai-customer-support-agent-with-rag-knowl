import { type Page } from "@playwright/test";

// Shared test helpers + the SELECTOR CONTRACT the feature slices must satisfy.
//
// data-testid contract (feature slices must render these):
//   Chat page "/":
//     chat-input        — the question textarea/input
//     chat-send         — the send button (Enter in the input must also submit)
//     new-chat          — "New conversation" control
//     user-message      — a user message bubble
//     assistant-message — an assistant answer bubble
//     sources           — source label under an assistant answer (e.g. "Source: Refund Policy")
//   Admin page "/admin":
//     doc-row           — one per seeded knowledge-base document (5 total)
//     session-question  — one per question asked this session (from lib/session-store)
//
// The chat page MUST call addQuestion(text) from lib/session-store for every user
// question so the admin feed reflects the session.

/** Test/offline sentinel: no real key, deterministic canned output in lib/llm branches. */
export const MOCK_BYOK = { provider: "mock", apiKey: "test", model: "mock" };

/** Seed localStorage.byok to the mock sentinel before any page script runs. */
export async function seedMockByok(page: Page): Promise<void> {
  await page.addInitScript((byok) => {
    window.localStorage.setItem("byok", JSON.stringify(byok));
  }, MOCK_BYOK);
}

/** Ensure NO key is present (exercises the retrieval-only fallback path). */
export async function clearByok(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.localStorage.removeItem("byok");
  });
}

/** Attach console/page error collectors. Call BEFORE navigating. Favicon 404s ignored. */
export function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" && !/favicon/i.test(msg.text())) errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  return errors;
}

/** Type a question in the chat and submit it (button if present, else Enter). */
export async function askQuestion(page: Page, text: string): Promise<void> {
  const input = page.getByTestId("chat-input");
  await input.click();
  await input.fill(text);
  const send = page.getByTestId("chat-send");
  if (await send.count()) {
    await send.first().click();
  } else {
    await input.press("Enter");
  }
}

export function assistantMessages(page: Page) {
  return page.getByTestId("assistant-message");
}
