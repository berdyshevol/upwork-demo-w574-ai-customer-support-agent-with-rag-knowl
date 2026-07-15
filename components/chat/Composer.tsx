"use client";

import { useState } from "react";

/**
 * Question composer: a growing textarea plus Send. Enter submits, Shift+Enter
 * inserts a newline. Send is disabled while a request is in flight or the field
 * is empty; the field itself stays enabled so the visitor can keep typing.
 */
export function Composer({
  onSend,
  busy,
}: {
  onSend: (text: string) => void;
  busy: boolean;
}) {
  const [value, setValue] = useState("");

  const submit = () => {
    const text = value.trim();
    if (!text || busy) return;
    onSend(text);
    setValue("");
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:border-slate-400"
    >
      <textarea
        data-testid="chat-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        rows={1}
        placeholder="Ask about refunds, shipping, billing…"
        aria-label="Ask a support question"
        className="max-h-40 min-h-[2.5rem] min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400"
      />
      <button
        data-testid="chat-send"
        type="submit"
        disabled={busy || value.trim().length === 0}
        aria-label="Send question"
        className="shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? "…" : "Send"}
      </button>
    </form>
  );
}
