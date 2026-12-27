"use client";
import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { loadState, saveState, seedState, type DemoState } from "@/lib/demo-store";
import { loadAdminState } from "@/lib/admin-api";
import { formatUSD } from "@/lib/pricing";
import { ConfirmButton, PageTitle, inputCls, labelCls } from "@/components/admin/ui";
const RATE_LABELS: Record<string, string> = {
  residential: "Residential", commercial: "Commercial", hospitality: "Hospitality",
  interior: "Interior design", renovation: "Renovation", landscape: "Landscape design",
};
export default function PricingPage() {
  const [state, setState] = useState<DemoState | null>(null);
  const [sampleArea, setSampleArea] = useState(2000);
  const [sampleType, setSampleType] = useState("residential");
  const [sampleFinish, setSampleFinish] = useState("premium");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
  useEffect(() => { loadAdminState().then(setState).catch(() => setState(loadState())); }, []);
  const sample = useMemo(() => {
    if (!state) return 0;
    const p = state.pricing;
    return sampleArea * (p.rates[sampleType] || 0) * (p.multipliers[sampleFinish] || 1);
  }, [state, sampleArea, sampleType, sampleFinish]);
  if (!state) return <p className="text-muted">Loading pricing…</p>;
  const pricing = state.pricing;
  const updatePricing = (patch: Partial<DemoState["pricing"]>) => {
    const next = { ...state, pricing: { ...pricing, ...patch } };
    saveState(next); setState(next);
  };
  const numberField = (label: string, value: number, onChange: (n: number) => void, step = "1") => (
    <label className="block"><span className={labelCls}>{label}</span>
      <input type="number" step={step} min="0" value={value}
        onChange={(e) => { const n = parseFloat(e.target.value); if (!Number.isNaN(n) && n >= 0) onChange(n); }}
        className={inputCls} /></label>
  );
  return (<>
    <PageTitle title="Pricing" sub="Illustrative demonstration rates stored in Neon. Saved quotations keep their pricing snapshot."
      action={<ConfirmButton label={<span className="flex items-center gap-2"><RotateCcw size={16} /> Reset to defaults</span>}
        confirmText="Reset pricing to the original demonstration defaults?"
        className="btn btn-dark"
        onConfirm={() => updatePricing(seedState().pricing)} />} />
    <div className="grid gap-6 xl:grid-cols-3">
      <section className="space-y-8 border border-line bg-white p-6 xl:col-span-2">
        <div>
          <h2 className="display text-3xl">Base rates (USD per sq ft)</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Object.keys(RATE_LABELS).map((key) =>
              numberField(RATE_LABELS[key], pricing.rates[key] ?? 0,
                (n) => updatePricing({ rates: { ...pricing.rates, [key]: n } })))}
          </div>
        </div>
        <div>
          <h2 className="display text-3xl">Finishing multipliers</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {["standard", "premium", "luxury"].map((key) =>
              numberField(key[0].toUpperCase() + key.slice(1), pricing.multipliers[key] ?? 1,
                (n) => updatePricing({ multipliers: { ...pricing.multipliers, [key]: n } }), "0.05"))}
          </div>
        </div>
        <div>
          <h2 className="display text-3xl">Additional services</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {pricing.servicePricing.map((s) =>
              numberField(`${s.label} (${s.kind === "flat" ? "USD flat" : "% of adjusted base"})`, s.value,
                (n) => updatePricing({ servicePricing: pricing.servicePricing.map((x) => x.id === s.id ? { ...x, value: n } : x) }), "0.5"))}
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {numberField("Estimate range (± %)", pricing.rangePercent,
            (n) => updatePricing({ rangePercent: Math.min(50, n) }))}
          <label className="block"><span className={labelCls}>Currency</span>
            <select value={pricing.currency} onChange={(e) => updatePricing({ currency: e.target.value })} className={inputCls}>
              {["USD", "EUR", "GBP"].map((c) => <option key={c}>{c}</option>)}
            </select>
            <span className="mt-1.5 block text-sm text-muted">Demo calculator formats USD; other currencies need Phase 2 conversion.</span></label>
        </div>
      </section>
      <aside className="h-fit border border-line bg-charcoal p-6 text-white">
        <h2 className="display text-3xl">Live sample</h2>
        <div className="mt-6 space-y-5">
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-white/70">Project type</span>
            <select value={sampleType} onChange={(e) => setSampleType(e.target.value)}
              className="w-full border border-white/20 bg-charcoal px-3.5 py-2.5 outline-none focus:border-primary">
              {Object.entries(RATE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select></label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-white/70">Area (sq ft)</span>
            <input type="number" min="0" value={sampleArea} onChange={(e) => setSampleArea(parseFloat(e.target.value) || 0)}
              className="w-full border border-white/20 bg-charcoal px-3.5 py-2.5 outline-none focus:border-primary" /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-white/70">Finish</span>
            <select value={sampleFinish} onChange={(e) => setSampleFinish(e.target.value)}
              className="w-full border border-white/20 bg-charcoal px-3.5 py-2.5 outline-none focus:border-primary">
              {["standard", "premium", "luxury"].map((f) => <option key={f} value={f}>{f[0].toUpperCase() + f.slice(1)}</option>)}
            </select></label>
        </div>
        <p className="mt-8 text-sm uppercase tracking-[.16em] text-white/50">Estimated total</p>
        <p className="display mt-2 text-5xl">{formatUSD(sample)}</p>
        <p className="mt-2 text-white/65">Range {formatUSD(sample * (1 - pricing.rangePercent / 100))} – {formatUSD(sample * (1 + pricing.rangePercent / 100))}</p>
      </aside>
    </div>
  </>);
}
