// RAG chat endpoint. Retrieves the top-k knowledge-base chunks for the question,
// then answers ONLY from them:
//   - nothing relevant retrieved  -> "I don't have that in the knowledge base." (no source)
//   - a real BYOK key is supplied -> the visitor's own LLM, grounded in the chunks
//   - mock / no key / any LLM error -> a deterministic answer assembled from the chunks
// It never calls a paid model on our own credentials and never crashes without a key.
import { NextResponse } from "next/server";
import { generateText } from "ai";

import { retrieve, type RetrievalResult } from "@/lib/retriever";
import { isMock, isUsableByok, modelFor, type Byok } from "@/lib/llm";
import type { Chunk } from "@/lib/types";

export const runtime = "nodejs";

const NOT_IN_KB = "I don't have that in the knowledge base.";
const TOP_K = 3;

interface HistoryTurn {
  role?: string;
  text?: string;
  content?: string;
}

interface ChatRequest {
  question?: unknown;
  history?: unknown;
  byok?: unknown;
}

/** Build "[Source: Title]\n<chunk text>" context blocks the answer must stay within. */
function contextBlock(chunks: Chunk[]): string {
  return chunks.map((c) => `[Source: ${c.title}]\n${c.text}`).join("\n\n");
}

/**
 * Deterministic, key-free answer: return the text of the top chunk(s) belonging to
 * the best-matching document, verbatim from the KB. Grounded by construction — it
 * only ever echoes retrieved chunks, so it cannot hallucinate. Cites exactly the
 * source(s) whose text went into the answer (not the wider top-k set).
 */
function deterministicAnswer(result: RetrievalResult): { answer: string; sources: string[] } {
  const primary = result.sources[0];
  const used = result.chunks.filter((c) => c.title === primary).slice(0, 2);
  const chunks = used.length ? used : result.chunks.slice(0, 1);
  const answer = chunks.map((c) => c.text).join(" ").trim();
  const sources: string[] = [];
  for (const c of chunks) if (!sources.includes(c.title)) sources.push(c.title);
  return { answer, sources };
}

/** Normalize the incoming history into AI-SDK messages, tolerant of shape drift. */
function toModelMessages(history: unknown): { role: "user" | "assistant"; content: string }[] {
  if (!Array.isArray(history)) return [];
  const out: { role: "user" | "assistant"; content: string }[] = [];
  for (const raw of history as HistoryTurn[]) {
    const content = (raw?.text ?? raw?.content ?? "").toString().trim();
    if (!content) continue;
    out.push({ role: raw?.role === "assistant" ? "assistant" : "user", content });
  }
  return out;
}

export async function POST(req: Request) {
  let body: ChatRequest = {};
  try {
    body = (await req.json()) as ChatRequest;
  } catch {
    // Malformed/empty body — treat as an empty question, handled below.
  }

  const question = typeof body.question === "string" ? body.question.trim() : "";
  if (!question) {
    return NextResponse.json({ answer: NOT_IN_KB, sources: [] as string[] });
  }

  // 1) Retrieve. If nothing overlaps the KB, refuse instead of guessing — this
  //    guard runs BEFORE any LLM call, so an off-topic question never reaches a
  //    paid model and never gets a fabricated source.
  const result = retrieve(question, TOP_K);
  if (result.score <= 0 || result.chunks.length === 0) {
    return NextResponse.json({ answer: NOT_IN_KB, sources: [] as string[] });
  }

  const byok = (body.byok ?? null) as Byok | null;

  // 2) Real visitor key -> call THEIR provider, grounded strictly in the chunks.
  //    Any failure (bad key, provider/SDK error, empty output) degrades to the
  //    deterministic answer so the endpoint always responds.
  if (isUsableByok(byok) && !isMock(byok)) {
    try {
      const { text } = await generateText({
        model: modelFor(byok),
        system:
          "You are a customer-support assistant. Answer the user's question using ONLY the " +
          "CONTEXT below, which is drawn from the company knowledge base. Do not use any outside " +
          "knowledge. If the answer is not contained in the CONTEXT, reply with exactly: " +
          `"${NOT_IN_KB}". Be concise and helpful.\n\nCONTEXT:\n${contextBlock(result.chunks)}`,
        messages: [...toModelMessages(body.history), { role: "user", content: question }],
      });
      const answer = (text ?? "").trim();
      if (answer) {
        // If the model itself said "not in the KB", don't attach a source.
        const refused = answer === NOT_IN_KB;
        return NextResponse.json({ answer, sources: refused ? [] : result.sources });
      }
    } catch {
      // fall through to the deterministic answer below
    }
  }

  // 3) Mock / no key / LLM failure -> deterministic retrieval-based answer.
  return NextResponse.json(deterministicAnswer(result));
}
