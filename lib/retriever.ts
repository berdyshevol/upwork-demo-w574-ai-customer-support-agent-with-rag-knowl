// Keyword/overlap retriever over the seeded knowledge base (lib/kb).
// OWNED BY the Chat/RAG feature slice. Pure + dependency-free so it runs the
// same on the server (api/chat) and in tests. No embeddings, no network — the
// score is a deterministic term-overlap count, which is enough to (a) pick the
// right document for an in-scope question and (b) score 0 for an off-topic one,
// so the caller can refuse instead of hallucinating.

import { chunksFromDocs } from "./kb";
import type { Chunk } from "./types";

/** Result of a top-k retrieval. `score` is the best (max) chunk overlap score. */
export interface RetrievalResult {
  /** Top-k chunks, most relevant first. Empty when nothing overlaps the query. */
  chunks: Chunk[];
  /** Distinct parent-document titles across `chunks`, in first-seen order. */
  sources: string[];
  /** Overlap score of the best chunk; 0 means "nothing in the KB matched". */
  score: number;
}

// Generic function/question words carry no topical signal — drop them so a query
// like "How do I request a refund?" is compared on {request, refund} only.
const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "could", "do", "does",
  "for", "from", "get", "had", "has", "have", "how", "i", "if", "in", "into",
  "is", "it", "its", "me", "my", "no", "not", "of", "on", "or", "please", "so",
  "that", "the", "their", "them", "then", "there", "these", "they", "this", "to",
  "up", "use", "want", "was", "we", "what", "whats", "when", "where", "which",
  "who", "why", "will", "with", "would", "you", "your",
]);

/** Lowercase, then collapse regular English plurals so "methods" ~ "method". */
function normalizeToken(raw: string): string {
  const t = raw.toLowerCase();
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}

/** Split arbitrary text into normalized, meaningful terms. */
function termsOf(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w))
    .map(normalizeToken)
    .filter((w) => w.length >= 2);
}

// Pre-index the (static) knowledge base once at module load: for each chunk keep
// its normalized token list (for term frequency) and a set (for fast lookup).
interface IndexedChunk {
  chunk: Chunk;
  tokens: string[];
  set: Set<string>;
}

const INDEX: IndexedChunk[] = chunksFromDocs.map((chunk) => {
  const tokens = termsOf(chunk.text);
  return { chunk, tokens, set: new Set(tokens) };
});

/**
 * Score = number of DISTINCT query terms present in the chunk (primary), with the
 * chunk's total term frequency as a tie-breaker so the most on-topic chunk of a
 * document ranks first.
 */
function scoreChunk(queryTerms: string[], entry: IndexedChunk): { overlap: number; tf: number } {
  let overlap = 0;
  let tf = 0;
  for (const term of queryTerms) {
    if (entry.set.has(term)) {
      overlap += 1;
      for (const tok of entry.tokens) if (tok === term) tf += 1;
    }
  }
  return { overlap, tf };
}

/**
 * Retrieve the top-k most relevant chunks for `question`. Returns empty
 * chunks/sources and score 0 when nothing in the KB overlaps the query — the
 * signal the caller uses to fall back to "not in the knowledge base".
 */
export function retrieve(question: string, k = 3): RetrievalResult {
  const queryTerms = Array.from(new Set(termsOf(question)));
  if (queryTerms.length === 0) return { chunks: [], sources: [], score: 0 };

  const ranked = INDEX.map((entry) => ({ entry, ...scoreChunk(queryTerms, entry) }))
    .filter((r) => r.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || b.tf - a.tf);

  const top = ranked.slice(0, k);
  const chunks = top.map((r) => r.entry.chunk);

  const sources: string[] = [];
  for (const c of chunks) if (!sources.includes(c.title)) sources.push(c.title);

  return { chunks, sources, score: top.length ? top[0].overlap : 0 };
}
