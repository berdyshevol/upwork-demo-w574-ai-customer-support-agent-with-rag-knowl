import type { Metadata } from "next";
import { documents } from "@/lib/kb";
import { DocsTable } from "@/components/admin/DocsTable";
import { SessionActivity } from "@/components/admin/SessionActivity";

export const metadata: Metadata = {
  title: "Admin — Support Copilot",
};

// Admin dashboard: what the assistant knows (the seeded knowledge base) and what
// it is being asked (live session activity). Read-only — no editing.
export default function AdminPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Admin</h1>
        <p className="mt-1 text-sm text-slate-500">
          The knowledge base the assistant answers from, and live activity for this session.
        </p>
      </header>

      <section className="space-y-3" aria-labelledby="kb-heading">
        <div>
          <h2 id="kb-heading" className="text-base font-semibold text-slate-900">
            Knowledge base
          </h2>
          <p className="text-sm text-slate-500">
            Seeded support documents. Every answer is retrieved from these chunks.
          </p>
        </div>
        <DocsTable documents={documents} />
      </section>

      <section className="space-y-3" aria-labelledby="activity-heading">
        <div>
          <h2 id="activity-heading" className="text-base font-semibold text-slate-900">
            Session activity
          </h2>
          <p className="text-sm text-slate-500">
            Read-only feed of every question asked in this browser session. Updates live.
          </p>
        </div>
        <SessionActivity />
      </section>
    </div>
  );
}
