import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";

// BYOK (Bring Your Own Key) helper. OWNED BY FOUNDATION.
// The visitor pastes their own key in Settings; it is saved to localStorage
// under "byok" and used to build an AI SDK model instance that talks to the
// provider directly from the browser. We NEVER hardcode, log, or persist a key
// beyond the visitor's own localStorage, and never bill our own credentials.

export type Provider = "anthropic" | "openai" | "google" | "mock";

export interface Byok {
  provider: Provider;
  apiKey: string;
  model: string;
}

/** localStorage key the visitor's BYOK config is stored under. */
export const BYOK_KEY = "byok";

export const PROVIDER_LABELS: Record<Exclude<Provider, "mock">, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
};

/** First entry of each list is that provider's default model. */
export const PROVIDER_MODELS: Record<Exclude<Provider, "mock">, string[]> = {
  anthropic: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  openai: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  google: ["gemini-2.0-flash", "gemini-2.5-pro"],
};

/** True when the config is complete enough to attempt a live provider call. */
export function isUsableByok(byok: Byok | null): byok is Byok {
  return Boolean(byok?.provider && byok.apiKey && byok.model);
}

/** True for the test/offline sentinel — callers return canned output instead of a live call. */
export function isMock(byok: Byok | null): boolean {
  return byok?.provider === "mock";
}

/** Read the visitor's saved {provider, apiKey, model}, or null if unset/invalid. */
export function loadByok(): Byok | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Byok>;
    if (parsed?.provider && typeof parsed.apiKey === "string" && parsed.model) {
      return { provider: parsed.provider, apiKey: parsed.apiKey, model: parsed.model };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveByok(byok: Byok): void {
  window.localStorage.setItem(BYOK_KEY, JSON.stringify(byok));
}

export function clearByok(): void {
  window.localStorage.removeItem(BYOK_KEY);
}

/**
 * Build an AI SDK model instance for the visitor's key. Browser-side callers get
 * `dangerouslyAllowBrowser: true` so the request goes browser → provider directly.
 * Throws for the "mock" provider — callers must branch on isMock() first.
 */
export function modelFor(byok: Byok) {
  // The @ai-sdk/* factory settings type does not declare dangerouslyAllowBrowser,
  // but the underlying provider clients honor it; cast to keep the runtime flag.
  const settings = { apiKey: byok.apiKey, dangerouslyAllowBrowser: true } as unknown as {
    apiKey: string;
  };
  switch (byok.provider) {
    case "anthropic":
      return createAnthropic(settings)(byok.model);
    case "openai":
      return createOpenAI(settings)(byok.model);
    case "google":
      return createGoogleGenerativeAI(settings)(byok.model);
    default:
      throw new Error(`no live model for provider: ${byok.provider}`);
  }
}
