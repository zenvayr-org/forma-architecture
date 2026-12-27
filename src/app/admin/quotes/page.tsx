"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { loadState, saveState, type DemoState, type QuoteStatus } from "@/lib/demo-store";
import { loadAdminState, apiMutate, QUOTE_STATUS_TO_DB } from "@/lib/admin-api";
import { formatUSD } from "@/lib/pricing";
import { PageTitle, StatusBadge, inputCls } from "@/components/admin/ui";
const STATUSES: QuoteStatus[] = ["Draft", "Submitted", "Under review", "Approved", "Rejected"];
export default function QuotesPage() {
  const [state, setState] = useState<DemoState | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
  useEffect(() => { loadAdminState().then(setState).catch(() => setState(loadState())); }, []);
  const filtered = useMemo(() => !state ? [] : state.quotes.filter((q) =>
    (status === "All" || q.status === status) &&
    `${q.reference} ${q.customer} ${q.projectType}`.toLowerCase().includes(query.toLowerCase())),
    [state, query, status]);
  if (!state) return <p className="text-muted">Loading quotations…</p>;
  const update = (next: DemoState) => { saveState(next); setState({ ...next }); };
  return (<>
    <PageTitle title="Quotations" sub="Saved quotations keep their original pricing snapshot when rates change." />
    <div className="mb-6 flex flex-wrap gap-3">
      <label className="flex min-w-56 flex-1 items-center gap-2 border border-line bg-white px-3.5">
        <Search size={17} className="text-muted" /><span className="sr-only">Search quotations</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search reference or customer" className="w-full py-2.5 outline-none" /></label>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputCls} !w-auto`} aria-label="Status filter">
        <option>All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
    </div>
    <div className="overflow-x-auto border border-line bg-white">
      <table className="w-full min-w-[820px] text-left text-[15px]">
        <thead><tr className="border-b border-line text-sm uppercase tracking-wide text-muted">
          <th className="px-5 py-4">Reference</th><th className="px-5 py-4">Customer</th><th className="px-5 py-4">Project</th>
          <th className="px-5 py-4">Estimate</th><th className="px-5 py-4">Created</th><th className="px-5 py-4">Status</th></tr></thead>
        <tbody>
          {filtered.map((q) => (
            <tr key={q.id} className="border-b border-line last:border-0">
              <td className="px-5 py-4"><Link href={`/admin/quotes/${q.id}`} className="font-semibold hover:text-primary-hover">{q.reference}</Link></td>
              <td className="px-5 py-4">{q.customer}</td><td className="px-5 py-4">{q.projectType}</td>
              <td className="px-5 py-4 font-medium">{formatUSD(q.total + q.adjustment)}</td>
              <td className="px-5 py-4">{q.date}</td>
              <td className="px-5 py-4">
                <select value={q.status} aria-label={`Status for ${q.reference}`}
                  onChange={(e) => { apiMutate(`/api/admin/quotes/${q.id}/status`, "PATCH", { status: QUOTE_STATUS_TO_DB[e.target.value] }).catch(() => undefined); update({ ...state, quotes: state.quotes.map((x) => x.id === q.id ? { ...x, status: e.target.value as QuoteStatus } : x) }); }}
                  className="border border-line bg-white px-2 py-1.5 text-sm outline-none focus:border-primary">
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <span className="mt-1.5 block"><StatusBadge status={q.status} /></span>
              </td>
            </tr>
          ))}
          {!filtered.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-muted">No quotations match.</td></tr>}
        </tbody>
      </table>
    </div>
  </>);
}
