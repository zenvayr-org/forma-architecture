"use client";
export const inputCls = "w-full border border-line bg-white px-3.5 py-2.5 text-[15px] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/25";
export const labelCls = "mb-1.5 block text-sm font-medium";
export function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    New: "bg-primary/15 text-primary-hover", Contacted: "bg-blue-100 text-blue-800",
    "Consultation scheduled": "bg-violet-100 text-violet-800", "Proposal sent": "bg-amber-100 text-amber-800",
    Won: "bg-green-100 text-green-800", Lost: "bg-red-100 text-red-700",
    Draft: "bg-stone-200 text-stone-700", Submitted: "bg-primary/15 text-primary-hover",
    "Under review": "bg-amber-100 text-amber-800", Approved: "bg-green-100 text-green-800",
    Rejected: "bg-red-100 text-red-700", published: "bg-green-100 text-green-800",
    draft: "bg-stone-200 text-stone-700", Active: "bg-green-100 text-green-800", Inactive: "bg-stone-200 text-stone-700",
  };
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${colors[status] ?? "bg-stone-200 text-stone-700"}`}>{status}</span>;
}
export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="display text-4xl md:text-5xl">{title}</h1>{sub && <p className="mt-2 text-muted">{sub}</p>}</div>
      {action}
    </div>
  );
}
export function ConfirmButton({ label, confirmText, onConfirm, className }: {
  label: React.ReactNode; confirmText: string; onConfirm: () => void; className?: string;
}) {
  return <button className={className} onClick={() => { if (window.confirm(confirmText)) onConfirm(); }}>{label}</button>;
}
