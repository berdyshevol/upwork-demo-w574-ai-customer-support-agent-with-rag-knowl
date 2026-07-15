"use client";

import { useEffect, useState } from "react";
import { getQuestions, subscribe } from "@/lib/session-store";

// Live, read-only feed of every question asked in the current browser session.
// Reads from the shared session-store (lib/session-store) and re-renders whenever
// the chat page calls addQuestion. Newest question first.
//
// Initial state is empty on both the server and the first client render (the store
// returns [] when window is undefined), so there is no hydration mismatch; the
// effect then hydrates from sessionStorage and keeps the list in sync.
export function SessionActivity() {
  const [questions, setQuestions] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setQuestions(getQuestions());
    sync();
    return subscribe(sync);
  }, []);

  const count = questions.length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <h3 className="text-sm font-medium text-slate-900">Questions this session</h3>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-600">
          {count}
        </span>
      </div>

      {count === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-slate-500">
          No questions yet. Ask something on the Chat page and it will appear here in real time.
        </p>
      ) : (
        <ol className="divide-y divide-slate-100">
          {questions
            .map((text, index) => ({ text, index }))
            .reverse()
            .map(({ text, index }) => (
              <li
                key={index}
                data-testid="session-question"
                className="flex gap-3 px-4 py-3 text-sm"
              >
                <span className="mt-px shrink-0 tabular-nums text-slate-400">{index + 1}.</span>
                <span className="min-w-0 break-words text-slate-700">{text}</span>
              </li>
            ))}
        </ol>
      )}
    </div>
  );
}
