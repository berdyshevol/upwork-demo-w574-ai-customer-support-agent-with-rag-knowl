# Support Copilot — RAG Support Agent Demo

## Live demo

https://upwork-demo-w574-ai-customer-suppor.vercel.app


A retrieval-augmented customer-support chatbot. It answers questions grounded in a
seeded company knowledge base, cites the source document, refuses off-topic questions
instead of hallucinating, and ships a lightweight admin view of documents and session
activity.

## What it demonstrates

- **Grounded RAG chat** — top-k retrieval over a seeded knowledge base; answers are
  built only from retrieved chunks and show the source document title.
- **Honest refusals** — when nothing relevant is retrieved, it says the answer isn't in
  the knowledge base rather than inventing one.
- **BYOK (bring your own key)** — paste your own Anthropic / OpenAI / Google key in
  Settings to enable live answers (calls go browser → provider directly, via the Vercel
  AI SDK). With **no key**, a deterministic retrieval-only fallback still answers.
- **Admin dashboard** — lists every seeded document (title, type, chunk count) and a
  read-only feed of questions asked this session.

## Tech

Next.js (App Router) · TypeScript · Tailwind · Vercel AI SDK · Playwright.
All data is in-memory / seeded JSON. No API key is required to run the demo.

## Run locally

```bash
pnpm install
pnpm exec playwright install chromium
pnpm dev      # http://localhost:3000
pnpm build    # production build
pnpm test     # Playwright acceptance tests
```
