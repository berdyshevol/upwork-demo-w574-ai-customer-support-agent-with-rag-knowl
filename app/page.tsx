import { Chat } from "@/components/chat/Chat";

// The chat experience is the app's home route. Chat itself is a client component
// (it owns the transcript state, BYOK detection, and streaming); this route is a
// thin server shell so the rest of the tree can stay static.
export default function ChatPage() {
  return <Chat />;
}
