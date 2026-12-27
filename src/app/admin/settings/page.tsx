"use client";
import { useEffect, useState } from "react";
import { loadState, saveState, type DemoState } from "@/lib/demo-store";
import { loadAdminState, apiMutate } from "@/lib/admin-api";
import { PageTitle, inputCls, labelCls } from "@/components/admin/ui";
export default function SettingsPage() {
  const [state, setState] = useState<DemoState | null>(null);
  const [saved, setSaved] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
  useEffect(() => { loadAdminState().then(setState).catch(() => setState(loadState())); }, []);
  if (!state) return <p className="text-muted">Loading settings…</p>;
  const settings = state.settings;
  const set = (key: string, value: string | boolean) => {
    setSaved(false);
    setState({ ...state, settings: { ...settings, [key]: value } });
  };
  const save = async () => {
    try {
      await apiMutate("/api/admin/settings", "PATCH", {
        companyName: settings.companyName, companyEmail: settings.email,
        companyPhone: settings.phone, companyAddress: settings.address,
        businessHours: settings.hours,
      });
      setSaved(true);
    } catch { setSaved(false); }
  };
  const text = (key: string, label: string, backend = false) => (
    <label className="block"><span className={labelCls}>{label}{backend && <span className="ml-2 text-xs font-normal text-muted">requires backend</span>}</span>
      <input value={String(settings[key] ?? "")} onChange={(e) => set(key, e.target.value)} className={inputCls} /></label>
  );
  return (<>
    <PageTitle title="Settings" sub="Demonstration settings stored in your browser. Items marked “requires backend” need Phase 2 integration." />
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="space-y-5 border border-line bg-white p-6">
        <h2 className="display text-3xl">Company</h2>
        <div className="flex items-center gap-5">
          <span className="display flex h-16 w-16 items-center justify-center bg-charcoal text-3xl text-white">F</span>
          <div><p className="font-semibold">Logo preview</p><p className="text-sm text-muted">Uploads require Cloudinary (Phase 2).</p></div>
        </div>
        {text("companyName", "Company name")}
        {text("email", "Contact email", true)}
        {text("phone", "Phone")}
        {text("address", "Address")}
        {text("hours", "Business hours")}
      </section>
      <section className="space-y-5 border border-line bg-white p-6">
        <h2 className="display text-3xl">Preferences</h2>
        {text("instagram", "Instagram URL")}
        {text("linkedin", "LinkedIn URL")}
        <label className="block"><span className={labelCls}>Default currency</span>
          <select value={String(settings.currency ?? "USD")} onChange={(e) => set("currency", e.target.value)} className={inputCls}>
            {["USD", "EUR", "GBP"].map((c) => <option key={c}>{c}</option>)}
          </select></label>
        {([["notifyInquiries", "Email me about new inquiries"], ["notifyQuotes", "Email me about new quotations"]] as const).map(([key, label]) => (
          <label key={key} className="flex items-center justify-between gap-4 border border-line px-4 py-3.5">
            <span>{label}<span className="block text-sm text-muted">Requires Resend email delivery (Phase 2) — not simulated.</span></span>
            <input type="checkbox" checked={!!settings[key]} onChange={(e) => set(key, e.target.checked)} className="h-5 w-5 accent-[#FF8A00]" />
          </label>
        ))}
        <button onClick={save} className="btn btn-primary !px-8">Save settings</button>
        {saved && <p role="status" className="text-green-700">Settings saved to demo storage.</p>}
      </section>
    </div>
  </>);
}
