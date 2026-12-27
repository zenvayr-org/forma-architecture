"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, FileText, FolderKanban, Inbox, Tag } from "lucide-react";
import { loadState, type DemoState } from "@/lib/demo-store";
import { loadAdminState } from "@/lib/admin-api";
import { formatUSD } from "@/lib/pricing";
import { PageTitle, StatusBadge } from "@/components/admin/ui";
const RANGES = [["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["all", "All time"]] as const;
export default function DashboardPage() {
  const [state, setState] = useState<DemoState | null>(null);
  const [range, setRange] = useState<string>("30");
  const [now] = useState(() => Date.now());
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
  useEffect(() => { loadAdminState().then(setState).catch(() => setState(loadState())); }, []);
  const data = useMemo(() => {
    if (!state) return null;
    const cutoff = range === "all" ? 0 : now - parseInt(range, 10) * 86400000;
    const inRange = (d: string) => new Date(d).getTime() >= cutoff;
    const inquiries = state.inquiries.filter((i) => inRange(i.date));
    const quotes = state.quotes.filter((q) => inRange(q.date));
    const pipeline = quotes.filter((q) => ["Submitted", "Under review", "Approved"].includes(q.status))
      .reduce((sum, q) => sum + q.total + q.adjustment, 0);
    const weeks = Array.from({ length: 8 }, (_, i) => {
      const end = now - i * 7 * 86400000;
      const start = end - 7 * 86400000;
      return { label: `W${8 - i}`, count: state.inquiries.filter((x) => { const t = new Date(x.date).getTime(); return t > start && t <= end; }).length };
    }).reverse();
    const categories = Array.from(new Set(state.projects.map((p) => p.category))).map((c) => ({
      category: c, count: state.projects.filter((p) => p.category === c && p.publicationStatus === "published").length,
    }));
    return { inquiries, quotes, pipeline, weeks, categories };
  }, [state, range, now]);
  if (!state || !data) return <p className="text-muted">Loading dashboard…</p>;
  const maxWeek = Math.max(1, ...data.weeks.map((w) => w.count));
  const cards = [
    ["Total inquiries", data.inquiries.length], ["New inquiries", data.inquiries.filter((i) => i.status === "New").length],
    ["Active quotations", data.quotes.filter((q) => ["Submitted", "Under review"].includes(q.status)).length],
    ["Published projects", state.projects.filter((p) => p.publicationStatus === "published").length],
    ["Pipeline value", formatUSD(data.pipeline)],
  ];
  return (<>
    <PageTitle title="Dashboard" sub="Live data from the Neon database."
      action={
        <div className="flex flex-wrap gap-2" role="group" aria-label="Date range">
          {RANGES.map(([value, label]) => (
            <button key={value} onClick={() => setRange(value)} aria-pressed={range === value}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${range === value ? "border-charcoal bg-charcoal text-white" : "border-line bg-white hover:border-ink/40"}`}>{label}</button>
          ))}
        </div>
      } />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map(([label, value]) => (
        <div key={label} className="border border-line bg-white p-6">
          <p className="text-sm uppercase tracking-[.14em] text-muted">{label}</p>
          <p className="display mt-3 text-4xl">{value}</p>
        </div>
      ))}
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-3">
      <section className="border border-line bg-white p-6 xl:col-span-2" aria-label="Inquiry activity chart">
        <h2 className="display text-3xl">Inquiry activity</h2>
        <p className="mt-1 text-sm text-muted">Inquiries per week, last 8 weeks</p>
        <div className="mt-8 flex h-44 items-end gap-3">
          {data.weeks.map((w) => (
            <div key={w.label} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-sm font-semibold">{w.count}</span>
              <div className="w-full bg-primary transition-all" style={{ height: `${Math.max(4, (w.count / maxWeek) * 120)}px` }} role="img" aria-label={`${w.label}: ${w.count} inquiries`} />
              <span className="text-xs text-muted">{w.label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="border border-line bg-white p-6" aria-label="Project categories">
        <h2 className="display text-3xl">Projects by category</h2>
        <ul className="mt-6 space-y-4">
          {data.categories.map((c) => (
            <li key={c.category}>
              <div className="flex justify-between text-[15px]"><span>{c.category}</span><strong>{c.count}</strong></div>
              <div className="mt-1.5 h-2 bg-surface"><div className="h-full bg-charcoal" style={{ width: `${(c.count / Math.max(1, state.projects.length)) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
        <h3 className="display mt-9 text-2xl">Quick actions</h3>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[[FolderKanban, "New project", "/admin/projects/new"], [Inbox, "View inquiries", "/admin/inquiries"],
            [FileText, "Quotations", "/admin/quotes"], [Tag, "Edit pricing", "/admin/pricing"]].map(([Icon, label, href]) => {
            const I = Icon as typeof Inbox;
            return <Link key={href as string} href={href as string} className="flex items-center gap-2 border border-line px-4 py-3 font-medium transition hover:border-primary"><I size={17} className="text-primary-hover" />{label as string}</Link>;
          })}
        </div>
      </section>
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <section className="border border-line bg-white p-6">
        <div className="flex items-center justify-between"><h2 className="display text-3xl">Recent inquiries</h2>
          <Link href="/admin/inquiries" className="flex items-center gap-1 font-medium text-primary-hover">All <ArrowUpRight size={16} /></Link></div>
        <ul className="mt-5 divide-y divide-line">
          {data.inquiries.slice(0, 5).map((i) => (
            <li key={i.id}><Link href={`/admin/inquiries/${i.id}`} className="flex items-center justify-between gap-4 py-3.5">
              <span><span className="block font-medium">{i.name}</span><span className="text-sm text-muted">{i.projectType} · {i.location} · {i.date}</span></span>
              <StatusBadge status={i.status} /></Link></li>
          ))}
          {!data.inquiries.length && <li className="py-6 text-muted">No inquiries in this range.</li>}
        </ul>
      </section>
      <section className="border border-line bg-white p-6">
        <div className="flex items-center justify-between"><h2 className="display text-3xl">Recent quotations</h2>
          <Link href="/admin/quotes" className="flex items-center gap-1 font-medium text-primary-hover">All <ArrowUpRight size={16} /></Link></div>
        <ul className="mt-5 divide-y divide-line">
          {data.quotes.slice(0, 5).map((q) => (
            <li key={q.id}><Link href={`/admin/quotes/${q.id}`} className="flex items-center justify-between gap-4 py-3.5">
              <span><span className="block font-medium">{q.reference} · {q.customer}</span>
              <span className="text-sm text-muted">{q.projectType} · {formatUSD(q.total + q.adjustment)} · {q.date}</span></span>
              <StatusBadge status={q.status} /></Link></li>
          ))}
          {!data.quotes.length && <li className="py-6 text-muted">No quotations in this range.</li>}
        </ul>
      </section>
    </div>
    <section className="mt-6 border border-line bg-white p-6">
      <h2 className="display text-3xl">Recent activity</h2>
      <ul className="mt-5 space-y-3 text-[15px]">
        {[...data.inquiries.map((i) => ({ date: i.date, text: `Inquiry from ${i.name} — ${i.status}` })),
          ...data.quotes.map((q) => ({ date: q.date, text: `Quotation ${q.reference} — ${q.status}, ${formatUSD(q.total + q.adjustment)}` }))]
          .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
          .map((a, i) => <li key={i} className="flex gap-4"><span className="shrink-0 text-muted">{a.date}</span>{a.text}</li>)}
      </ul>
    </section>
  </>);
}
