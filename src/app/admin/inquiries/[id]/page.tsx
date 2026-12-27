"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { loadState, saveState, type DemoState, type InquiryStatus } from "@/lib/demo-store";
import { loadAdminState } from "@/lib/admin-api";
import { PageTitle, StatusBadge, inputCls, labelCls } from "@/components/admin/ui";
const STATUSES: InquiryStatus[] = ["New", "Contacted", "Consultation scheduled", "Proposal sent", "Won", "Lost"];
export default function InquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [state, setState] = useState<DemoState | null>(null);
  const [note, setNote] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
  useEffect(() => { loadAdminState().then(setState).catch(() => setState(loadState())); }, []);
  if (!state) return <p className="text-muted">Loading inquiry…</p>;
  const inquiry = state.inquiries.find((i) => i.id === id);
  if (!inquiry) return <p className="text-muted">Inquiry not found. <Link href="/admin/inquiries" className="underline">Back</Link></p>;
  const update = (next: DemoState) => { saveState(next); setState({ ...next }); };
  const patch = (p: Partial<typeof inquiry>) =>
    update({ ...state, inquiries: state.inquiries.map((x) => x.id === id ? { ...x, ...p } : x) });
  return (<>
    <PageTitle title={inquiry.name} sub={`${inquiry.projectType} · ${inquiry.location} · received ${inquiry.date}`}
      action={<StatusBadge status={inquiry.status} />} />
    <div className="grid gap-6 xl:grid-cols-3">
      <section className="border border-line bg-white p-6 xl:col-span-2">
        <h2 className="display text-3xl">Inquiry details</h2>
        <dl className="mt-6 space-y-3.5">
          {[["Email", inquiry.email], ["Phone", inquiry.phone], ["Project type", inquiry.projectType],
            ["Location", inquiry.location], ["Budget", inquiry.budget], ["Preferences", inquiry.preferences]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-line pb-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
          ))}
        </dl>
        <label className="mt-7 block max-w-xs"><span className={labelCls}>Update status</span>
          <select value={inquiry.status} onChange={(e) => patch({ status: e.target.value as InquiryStatus })} className={inputCls}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select></label>
        <p className="mt-4 text-sm text-muted">Reference images: none attached in this demo record. Uploads from the quote flow stay in the visitor&apos;s browser until Phase 2 (Cloudinary).</p>
      </section>
      <section className="border border-line bg-white p-6">
        <h2 className="display text-3xl">Timeline & notes</h2>
        <ol className="mt-6 space-y-4">
          <li className="flex gap-3"><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
            <span><strong className="block text-[15px]">Inquiry received</strong><span className="text-sm text-muted">{inquiry.date}</span></span></li>
          {inquiry.notes.map((n, i) => (
            <li key={i} className="flex gap-3"><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-charcoal" />
              <span><span className="block text-[15px]">{n.text}</span><span className="text-sm text-muted">{n.date}</span></span></li>
          ))}
        </ol>
        <label className="mt-7 block"><span className={labelCls}>Add communication note</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className={inputCls}
            placeholder="Called client, discussed timeline…" /></label>
        <button disabled={!note.trim()} onClick={() => { patch({ notes: [...inquiry.notes, { date: new Date().toISOString().slice(0, 10), text: note.trim() }] }); setNote(""); }}
          className="btn btn-primary mt-4 disabled:opacity-50">Add note</button>
      </section>
    </div>
  </>);
}
