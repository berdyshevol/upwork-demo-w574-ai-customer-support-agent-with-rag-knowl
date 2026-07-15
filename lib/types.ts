// Shared domain types for the RAG support-agent demo.
// OWNED BY FOUNDATION. Feature slices import from here; do not redefine.

export type DocType = "pdf" | "docx";

/** A seeded knowledge-base document. `chunks` are the retrieval units, in order. */
export interface Document {
  id: string;
  title: string;
  type: DocType;
  chunks: string[];
}

/** A single retrieval unit, flattened from a Document (see lib/kb chunksFromDocs). */
export interface Chunk {
  id: string;
  text: string;
  /** Parent document title — used as the source label under an answer. */
  title: string;
}

export type Role = "user" | "assistant";

/** One chat message. `sources` holds the document title(s) an answer was grounded in. */
export interface Message {
  id: string;
  role: Role;
  text: string;
  sources: string[];
}
