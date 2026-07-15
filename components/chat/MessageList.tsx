import { MessageBubble } from "./MessageBubble";
import type { UiMessage } from "./types";

const EXAMPLES = [
  "How do I request a refund?",
  "How long does shipping take?",
  "What payment methods can I use?",
  "How do I reset my password?",
];

/**
 * The transcript. Before the first question it shows a short primer plus one-tap
 * example questions so a visitor can see grounded answers without typing.
 */
export function MessageList({
  messages,
  onExample,
}: {
  messages: UiMessage[];
  onExample: (text: string) => void;
}) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-2xl border border-dashed border-slate-200 bg-white/60 px-5 py-10 text-center">
        <span aria-hidden className="text-4xl">🛟</span>
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold text-slate-800">Ask the support knowledge base</h2>
          <p className="mx-auto max-w-md text-sm text-slate-500">
            I answer from five support documents — Refund Policy, Shipping, Account &amp; Login,
            Billing, and Returns — and cite the source behind every answer. No API key needed; add
            your own in Settings for live AI phrasing.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {EXAMPLES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onExample(q)}
              className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-100"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {messages.map((m) => (
        <MessageBubble key={m.id} message={m} />
      ))}
    </div>
  );
}
