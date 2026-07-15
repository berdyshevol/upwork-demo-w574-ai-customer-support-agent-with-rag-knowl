import type { Document } from "@/lib/types";

// Read-only view of the seeded knowledge base. One row per document with its
// file type and how many retrieval chunks it contributes. Server-rendered — the
// document set is static, seeded data (lib/kb), so no client JS is needed here.

const TYPE_LABEL: Record<Document["type"], string> = {
  pdf: "PDF",
  docx: "DOCX",
};

export function DocsTable({ documents }: { documents: Document[] }) {
  const totalChunks = documents.reduce((sum, doc) => sum + doc.chunks.length, 0);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Table scrolls inside its own box so the page body never overflows at 375px. */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-medium uppercase tracking-wide text-slate-500">
              <th scope="col" className="px-4 py-3">
                Document
              </th>
              <th scope="col" className="px-4 py-3">
                Type
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Chunks
              </th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => (
              <tr
                key={doc.id}
                data-testid="doc-row"
                className="border-b border-slate-100 last:border-0"
              >
                <td className="px-4 py-3 font-medium text-slate-900">{doc.title}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-slate-600">
                    {TYPE_LABEL[doc.type]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                  {doc.chunks.length}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="text-xs text-slate-500">
              <td className="px-4 py-3" colSpan={2}>
                {documents.length} documents
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{totalChunks} chunks</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
