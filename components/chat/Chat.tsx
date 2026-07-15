"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isMock, isUsableByok, loadByok, modelFor } from "@/lib/llm";
import { addQuestion } from "@/lib/session-store";
import { Composer } from "./Composer";
import { MessageList } from "./MessageList";
import type { UiMessage } from "./types";

// Grounding rules for the live-provider path: the model may only rephrase the
// retrieved answer, never add facts. Retrieval + sources always come from
// /api/chat, so the no-key and mock paths are fully deterministic.
const SYSTEM_PROMPT =
  "You are Support Copilot, a customer-support assistant. Answer ONLY using the " +
  "knowledge-base context provided by the system. Never invent policies, numbers, or " +
  "facts that are not in the context. If the context does not cover the question, say the " +
  "answer is not in the knowledge base. Keep answers concise, friendly, and specific.";

const ERROR_TEXT =
  "Something went wrong reaching the assistant. Please check your connection and try again.";

const NOT_FOUND_TEXT =
  "I couldn't find anything about that in the support knowledge base.";

/** Top-level chat experience: transcript, composer, and answer orchestration. */
export function Chat() {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const idRef = useRef(0);
  const endRef = useRef<HTMLDivElement | null>(null);

  const nextId = () => `m-${(idRef.current += 1)}`;

  const patch = (id: string, changes: Partial<UiMessage>) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...changes } : m)));

  // Keep the newest turn in view as the transcript grows / streams.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy) return;

      // Record the question for the admin activity feed (shared session store).
      addQuestion(text);

      // Transcript as the visitor saw it when they hit send — becomes API history.
      const history = messages
        .filter((m) => !m.pending && !m.errored && m.text)
        .map((m) => ({ role: m.role, content: m.text }));

      // Generate ids in the handler (not inside the updater) — StrictMode double-
      // invokes updaters, and id generation must stay a pure, once-per-send effect.
      const userId = nextId();
      const assistantId = nextId();
      setMessages((prev) => [
        ...prev,
        { id: userId, role: "user", text, sources: [] },
        { id: assistantId, role: "assistant", text: "", sources: [], pending: true },
      ]);
      setBusy(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ question: text, history }),
        });
        if (!res.ok) throw new Error(`chat api ${res.status}`);

        const data = (await res.json()) as { answer?: string; sources?: string[] };
        const answer = (data.answer ?? "").trim();
        const sources = Array.isArray(data.sources) ? data.sources.filter(Boolean) : [];

        const byok = loadByok();
        const canLive =
          isUsableByok(byok) && !isMock(byok) && sources.length > 0 && answer.length > 0;

        if (canLive) {
          await streamLive(assistantId, text, answer, sources, patch);
        } else {
          patch(assistantId, {
            text: answer || NOT_FOUND_TEXT,
            sources,
            pending: false,
          });
        }
      } catch {
        patch(assistantId, { text: ERROR_TEXT, sources: [], pending: false, errored: true });
      } finally {
        setBusy(false);
      }
    },
    // `messages` is intentionally read via closure for the history snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busy, messages],
  );

  const newConversation = () => {
    if (busy) return;
    setMessages([]);
  };

  return (
    <div className="flex min-h-[calc(100vh_-_10rem)] flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-slate-900">Support Copilot</h1>
          <p className="text-sm text-slate-500">Grounded answers from the support knowledge base.</p>
        </div>
        <button
          type="button"
          data-testid="new-chat"
          onClick={newConversation}
          disabled={busy || messages.length === 0}
          className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          New conversation
        </button>
      </div>

      <div className="flex-1">
        <MessageList messages={messages} onExample={send} />
        <div ref={endRef} />
      </div>

      <Composer onSend={send} busy={busy} />
    </div>
  );
}

/**
 * Live-provider refinement. Streams a rephrased answer from the visitor's own key
 * (browser → provider directly, via lib/llm.modelFor). Sources stay exactly those
 * retrieved by the API; on any failure we fall back to the deterministic answer,
 * so a bad key never breaks the chat.
 */
async function streamLive(
  id: string,
  question: string,
  groundedAnswer: string,
  sources: string[],
  patch: (id: string, changes: Partial<UiMessage>) => void,
) {
  try {
    const byok = loadByok();
    if (!isUsableByok(byok)) {
      patch(id, { text: groundedAnswer, sources, pending: false });
      return;
    }
    const { streamText } = await import("ai");
    const result = streamText({
      model: modelFor(byok),
      system: SYSTEM_PROMPT,
      prompt:
        `Knowledge-base context (cited sources: ${sources.join(", ")}):\n` +
        `${groundedAnswer}\n\n` +
        `Customer question: ${question}\n\n` +
        `Answer using only the context above:`,
    });

    let acc = "";
    for await (const delta of result.textStream) {
      acc += delta;
      patch(id, { text: acc, sources, pending: true });
    }
    patch(id, { text: acc.trim() || groundedAnswer, sources, pending: false });
  } catch {
    // Live call failed (bad key, rate limit, offline) — show the grounded answer.
    patch(id, { text: groundedAnswer, sources, pending: false });
  }
}
