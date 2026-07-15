import type { UiMessage } from "./types";

/**
 * One turn in the transcript. User turns align right; assistant turns align left
 * and, when the answer is grounded, carry a "Source(s):" row of document badges.
 * The sources row renders ONLY when the answer cites at least one document — an
 * off-topic / unsupported answer shows no citation (see the off-topic guard).
 */
export function MessageBubble({ message }: { message: UiMessage }) {
  const isUser = message.role === "user";
  const streaming = !isUser && message.pending;
  const sources = dedupe(message.sources);
  const showSources = !isUser && sources.length > 0;

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`flex max-w-[85%] flex-col gap-1.5 ${isUser ? "items-end" : "items-start"}`}>
        <div
          data-testid={isUser ? "user-message" : "assistant-message"}
          className={
            "rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm " +
            (isUser
              ? "rounded-br-md bg-slate-900 text-white"
              : message.errored
                ? "rounded-bl-md border border-rose-200 bg-rose-50 text-rose-700"
                : "rounded-bl-md border border-slate-200 bg-white text-slate-800")
          }
        >
          <p className={"whitespace-pre-wrap break-words " + (streaming ? "streaming-caret" : "")}>
            {message.text}
          </p>
        </div>

        {showSources && (
          <div
            data-testid="sources"
            className="flex flex-wrap items-center gap-1.5 px-1 text-xs text-slate-500"
          >
            <span className="font-medium">Source{sources.length > 1 ? "s" : ""}:</span>
            {sources.map((title) => (
              <span
                key={title}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 font-medium text-slate-600"
              >
                <span aria-hidden>📄</span>
                {title}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function dedupe(items: string[]): string[] {
  return Array.from(new Set(items.filter(Boolean)));
}
