"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Eye, Plus, Trash2 } from "lucide-react";
import { loadState, saveState, type DemoState } from "@/lib/demo-store";
import { loadAdminState } from "@/lib/admin-api";
import { ConfirmButton, PageTitle, StatusBadge, inputCls, labelCls } from "@/components/admin/ui";
export default function AdminServicesPage() {
  const [state, setState] = useState<DemoState | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
  useEffect(() => { loadAdminState().then(setState).catch(() => setState(loadState())); }, []);
  if (!state) return <p className="text-muted">Loading services…</p>;
  const update = (next: DemoState) => { saveState(next); setState({ ...next }); };
  const patchService = (slug: string, patch: Partial<DemoState["services"][number]>) =>
    update({ ...state, services: state.services.map((s) => s.slug === slug ? { ...s, ...patch } : s) });
  const move = (i: number, dir: number) => {
    const services = [...state.services];
    const j = i + dir;
    if (j < 0 || j >= services.length) return;
    [services[i], services[j]] = [services[j], services[i]];
    update({ ...state, services });
  };
  const addService = () => {
    const n = state.services.length + 1;
    update({ ...state, services: [...state.services, {
      id: String(n).padStart(2, "0"), slug: `new-service-${Date.now()}`, title: "New service",
      description: "Describe this service.", longDescription: "", benefits: [], included: ["Consultation"],
      process: [], deliverables: ["Report"], faqs: [], relatedProjects: [],
      image: state.services[0]?.image ?? "", alt: "New service", active: false,
    }] });
  };
  return (<>
    <PageTitle title="Services" sub="Reorder, edit, activate or deactivate services shown on the public site."
      action={<button onClick={addService} className="btn btn-primary"><Plus size={17} /> Add service</button>} />
    <div className="space-y-4">
      {state.services.map((s, i) => (
        <section key={s.slug} className="border border-line bg-white p-5">
          <div className="flex flex-wrap items-center gap-4">
            <span className="relative block h-14 w-20 shrink-0 overflow-hidden">
              <Image src={s.image} alt="" fill sizes="80px" className="object-cover" /></span>
            <div className="min-w-48 flex-1">
              <h2 className="display text-2xl">{s.title}</h2>
              <p className="text-sm text-muted">{s.description}</p>
            </div>
            <StatusBadge status={s.active ? "Active" : "Inactive"} />
            <div className="flex items-center gap-1">
              <button onClick={() => move(i, -1)} aria-label={`Move ${s.title} up`} className="rounded p-2 text-muted hover:text-ink"><ArrowUp size={17} /></button>
              <button onClick={() => move(i, 1)} aria-label={`Move ${s.title} down`} className="rounded p-2 text-muted hover:text-ink"><ArrowDown size={17} /></button>
              <Link href={`/services/${s.slug}`} aria-label={`Preview ${s.title}`} className="rounded p-2 text-muted hover:text-primary-hover"><Eye size={18} /></Link>
              <button onClick={() => setEditing(editing === s.slug ? null : s.slug)}
                className="rounded px-3 py-2 text-sm font-medium text-muted hover:text-primary-hover">{editing === s.slug ? "Close" : "Edit"}</button>
              <button onClick={() => patchService(s.slug, { active: !s.active })}
                className="rounded px-3 py-2 text-sm font-medium text-muted hover:text-primary-hover">{s.active ? "Deactivate" : "Activate"}</button>
              <ConfirmButton label={<Trash2 size={17} />} confirmText={`Delete service ${s.title}? Demo data only.`}
                className="rounded p-2 text-muted hover:text-red-600"
                onConfirm={() => update({ ...state, services: state.services.filter((x) => x.slug !== s.slug) })} />
            </div>
          </div>
          {editing === s.slug && (
            <div className="mt-6 grid gap-5 border-t border-line pt-6 md:grid-cols-2">
              <label className="block"><span className={labelCls}>Title</span>
                <input value={s.title} onChange={(e) => patchService(s.slug, { title: e.target.value })} className={inputCls} /></label>
              <label className="block"><span className={labelCls}>Short description</span>
                <input value={s.description} onChange={(e) => patchService(s.slug, { description: e.target.value })} className={inputCls} /></label>
              <label className="block md:col-span-2"><span className={labelCls}>Long description</span>
                <textarea value={s.longDescription} rows={3} onChange={(e) => patchService(s.slug, { longDescription: e.target.value })} className={inputCls} /></label>
              <label className="block"><span className={labelCls}>Included (one per line)</span>
                <textarea value={s.included.join("\n")} rows={4}
                  onChange={(e) => patchService(s.slug, { included: e.target.value.split("\n").filter(Boolean) })} className={inputCls} /></label>
              <label className="block"><span className={labelCls}>Deliverables (one per line)</span>
                <textarea value={s.deliverables.join("\n")} rows={4}
                  onChange={(e) => patchService(s.slug, { deliverables: e.target.value.split("\n").filter(Boolean) })} className={inputCls} /></label>
            </div>
          )}
        </section>
      ))}
    </div>
  </>);
}
