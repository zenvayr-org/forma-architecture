"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { loadState, saveState, type DemoState, type QuoteStatus } from "@/lib/demo-store";
import { loadAdminState } from "@/lib/admin-api";
import { formatUSD } from "@/lib/pricing";
import { downloadPdf } from "@/lib/pdf";
import { PageTitle, StatusBadge, inputCls, labelCls } from "@/components/admin/ui";
const STATUSES: QuoteStatus[] = ["Draft", "Submitted", "Under review", "Approved", "Rejected"];
export default function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [state, setState] = useState<DemoState | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
  useEffect(() => { loadAdminState().then(setState).catch(() => setState(loadState())); }, []);
  if (!state) return <p className="text-muted">Loading quotation…</p>;
  const quote = state.quotes.find((q) => q.id === id);
  if (!quote) return <p className="text-muted">Quotation not found. <Link href="/admin/quotes" className="underline">Back</Link></p>;
  const update = (next: DemoState) => { saveState(next); setState({ ...next }); };
  const patch = (p: Partial<typeof quote>) =>
    update({ ...state, quotes: state.quotes.map((x) => x.id === id ? { ...x, ...p } : x) });
  const adjustedTotal = quote.total + quote.adjustment;
  const pdf = () => downloadPdf(`forma-estimate-${quote.reference}.pdf`, "Preliminary estimate", [
    `Reference: ${quote.reference}`, `Date: ${quote.date}`, "",
    "## Customer", `Name: ${quote.customer}`, `Email: ${quote.email}`, "",
    "## Project", `Type: ${quote.projectType}`, `Location: ${quote.location}`,
    `Area: ${quote.areaSqFt.toLocaleString()} sq ft`, `Style: ${quote.style}`, `Finish: ${quote.finish}`,
    `Requirements: ${quote.requirements || "-"}`, "",
    "## Selected services", ...quote.services.map((s) => `- ${s}`), "",
    "## Cost breakdown (illustrative USD)",
    `Estimated total: ${formatUSD(quote.total)}`,
    quote.adjustment ? `Admin adjustment: ${formatUSD(quote.adjustment)}` : "Admin adjustment: -",
    `Adjusted total: ${formatUSD(adjustedTotal)}`,
    `Preliminary range: ${formatUSD(adjustedTotal * 0.9)} - ${formatUSD(adjustedTotal * 1.1)}`, "",
    "## Disclaimer", "Preliminary illustrative estimate from a concept",
    "demonstration website by ZENVAYR. Not verified market pricing.",
  ]);
  return (<>
    <PageTitle title={quote.reference} sub={`${quote.customer} · ${quote.projectType} · ${quote.date}`}
      action={<div className="flex gap-3">
        <button onClick={pdf} className="btn btn-primary"><Download size={17} /> Download PDF</button>
        <button onClick={() => window.print()} className="btn btn-dark"><Printer size={17} /> Print</button>
      </div>} />
    <div className="grid gap-6 xl:grid-cols-3">
      <section className="border border-line bg-white p-6 xl:col-span-2">
        <h2 className="display text-3xl">Project specifications</h2>
        <dl className="mt-6 space-y-3.5">
          {[["Customer", quote.customer], ["Email", quote.email], ["Project type", quote.projectType],
            ["Location", quote.location], ["Area", `${quote.areaSqFt.toLocaleString()} sq ft`],
            ["Style", quote.style], ["Finish", quote.finish],
            ["Services", quote.services.join(", ")], ["Requirements", quote.requirements || "—"]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-line pb-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
          ))}
        </dl>
        <h2 className="display mt-10 text-3xl">Pricing breakdown</h2>
        <dl className="mt-6 space-y-3.5">
          <div className="flex justify-between"><dt className="text-muted">Original estimate (snapshot)</dt><dd className="font-medium">{formatUSD(quote.total)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Original range</dt><dd className="font-medium">{formatUSD(quote.rangeLow)} – {formatUSD(quote.rangeHigh)}</dd></div>
          <div className="flex justify-between border-t border-line pt-4 text-lg"><dt className="font-semibold">Adjusted total</dt><dd className="display text-3xl">{formatUSD(adjustedTotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Adjusted range (±10%)</dt><dd className="font-medium">{formatUSD(adjustedTotal * 0.9)} – {formatUSD(adjustedTotal * 1.1)}</dd></div>
        </dl>
      </section>
      <section className="space-y-6">
        <div className="border border-line bg-white p-6">
          <h2 className="display text-3xl">Manage</h2>
          <div className="mt-4"><StatusBadge status={quote.status} /></div>
          <label className="mt-5 block"><span className={labelCls}>Status</span>
            <select value={quote.status} onChange={(e) => patch({ status: e.target.value as QuoteStatus })} className={inputCls}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select></label>
          <label className="mt-5 block"><span className={labelCls}>Adjustment (USD, can be negative)</span>
            <input type="number" value={quote.adjustment}
              onChange={(e) => patch({ adjustment: parseFloat(e.target.value) || 0 })} className={inputCls} /></label>
          <p className="mt-2 text-sm text-muted">Totals recalculate immediately. The original snapshot is preserved above.</p>
        </div>
        <div className="border border-line bg-white p-6">
          <h2 className="display text-3xl">Internal notes</h2>
          <textarea value={quote.notes} rows={5} onChange={(e) => patch({ notes: e.target.value })}
            className={`${inputCls} mt-4`} placeholder="Internal only — never shown to the customer." />
        </div>
      </section>
    </div>
  </>);
}
