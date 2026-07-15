// Client-side store for questions asked during the current browser session.
// OWNED BY FOUNDATION. BOTH the chat page and the admin feed use THIS store —
// do not invent another. Backed by sessionStorage so it survives a route change
// or a hard reload within the same tab, and resets when the tab is closed.
//
// API:
//   addQuestion(q: string): void      — append a question to the session feed
//   getQuestions(): string[]          — all questions this session, oldest first
//   subscribe(cb: () => void): () => void  — notify on change; returns unsubscribe

const KEY = "session-questions";
const EVENT = "session-questions:change";

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function write(list: string[]): void {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Private mode / quota: the feed is a convenience, never block the app on it.
  }
}

export function addQuestion(q: string): void {
  if (typeof window === "undefined") return;
  const text = q.trim();
  if (!text) return;
  write([...read(), text]);
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function getQuestions(): string[] {
  return read();
}

export function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener(EVENT, handler);
  // `storage` covers the (rare) cross-tab case; harmless for the same-tab path.
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
