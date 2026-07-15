import type { Message } from "@/lib/types";

// View-model for the chat transcript. Extends the shared Message (id/role/text/
// sources) with transient UI flags that never leave the browser.
export interface UiMessage extends Message {
  /** Answer is still awaiting the API or streaming in from a live provider. */
  pending?: boolean;
  /** The request failed — the bubble shows a recoverable error, not a real answer. */
  errored?: boolean;
}
