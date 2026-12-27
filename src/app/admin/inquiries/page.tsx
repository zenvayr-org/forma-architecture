"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Download, Search, Trash2 } from "lucide-react";
import { loadState, saveState, type DemoState, type InquiryStatus } from "@/lib/demo-store";
import { loadAdminState, apiMutate, INQUIRY_STATUS_TO_DB } from "@/lib/admin-api";
import { ConfirmButton, PageTitle, StatusBadge, inputCls } from "@/components/admin/ui";
const STATUSES: InquiryStatus[] = ["New", "Contacted", "Consultation scheduled", "Proposal sent", "Won", "Lost"];
export default function InquiriesPage() {
  const [state, setState] = useState<DemoState | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("newest");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
  useEffect(() => { loadAdminState().then(setState).catch(() => setState(loadState())); }, []);
  const filtered = useMemo(() => {
    if (!state) return [];
    const list = state.inquiries.filter((i) =>
      (status === "All" || i.status === status) &&
      `${i.name} ${i.email} ${i.location} ${i.projectType}`.toLowerCase().includes(query.toLowerCase()));
    return [...list].sort((a, b) => sort === "oldest" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  }, [state, query, status, sort]);
  if (!state) return <p className="text-muted">Loading inquiries…</p>;
  const update = (next: DemoState) => { saveState(next); setState({ ...next }); };
  const exportCsv = () => {
    const rows = [["Name", "Email", "Phone", "Project type", "Location", "Budget", "Date", "Status"],
      ...filtered.map((i) => [i.name, i.email, i.phone, i.projectType, i.location, i.budget, i.date, i.status])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "forma-inquiries-demo.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };
  return (<>
    <PageTitle title="Inquiries" sub="Fictional demonstration customers. New quote and contact submissions appear here."
      action={<button onClick={exportCsv} className="btn btn-dark"><Download size={17} /> Export CSV</button>} />
    <div className="mb-6 flex flex-wrap gap-3">
      <label className="flex min-w-56 flex-1 items-center gap-2 border border-line bg-white px-3.5">
        <Search size={17} className="text-muted" /><span className="sr-only">Search inquiries</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, location" className="w-full py-2.5 outline-none" /></label>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputCls} !w-auto`} aria-label="Status filter">
        <option>All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${inputCls} !w-auto`} aria-label="Sort inquiries">
        <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
      </select>
    </div>
    <div className="overflow-x-auto border border-line bg-white">
      <table className="w-full min-w-[860px] text-left text-[15px]">
        <thead><tr className="border-b border-line text-sm uppercase tracking-wide text-muted">
          <th className="px-5 py-4">Customer</th><th className="px-5 py-4">Project</th><th className="px-5 py-4">Budget</th>
          <th className="px-5 py-4">Received</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Actions</th></tr></thead>
        <tbody>
          {filtered.map((i) => (
            <tr key={i.id} className="border-b border-line last:border-0">
              <td className="px-5 py-4"><Link href={`/admin/inquiries/${i.id}`} className="font-semibold hover:text-primary-hover">{i.name}</Link>
                <span className="block text-sm text-muted">{i.email} · {i.phone}</span></td>
              <td className="px-5 py-4">{i.projectType}<span className="block text-sm text-muted">{i.location}</span></td>
              <td className="px-5 py-4">{i.budget}</td><td className="px-5 py-4">{i.date}</td>
              <td className="px-5 py-4">
                <select value={i.status} aria-label={`Status for ${i.name}`}
                  onChange={(e) => { apiMutate(`/api/admin/inquiries/${i.id}`, "PATCH", { status: INQUIRY_STATUS_TO_DB[e.target.value] }).catch(() => undefined); update({ ...state, inquiries: state.inquiries.map((x) => x.id === i.id ? { ...x, status: e.target.value as InquiryStatus } : x) }); }}
                  className="border border-line bg-white px-2 py-1.5 text-sm outline-none focus:border-primary">
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <span className="mt-1.5 block"><StatusBadge status={i.status} /></span>
              </td>
              <td className="px-5 py-4">
                <ConfirmButton label={<Trash2 size={18} />} confirmText={`Delete inquiry from ${i.name}? Demo data only.`}
                  className="rounded p-2 text-muted hover:text-red-600"
                  onConfirm={() => update({ ...state, inquiries: state.inquiries.filter((x) => x.id !== i.id) })} />
              </td>
            </tr>
          ))}
          {!filtered.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-muted">No inquiries match.</td></tr>}
        </tbody>
      </table>
    </div>
  </>);
}
