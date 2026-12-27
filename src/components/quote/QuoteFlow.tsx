"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Download, FileText, Loader2,
  RotateCcw, Trash2, UploadCloud, X,
} from "lucide-react";
import {
  calculateEstimate, compareFinishes, formatUSD, pricingConfig,
  type FinishLevel, type ProjectType,
} from "@/lib/pricing";
import { downloadPdf } from "@/lib/pdf";
import { submitQuote } from "@/services/quote";
import { addQuoteAndInquiry, loadState } from "@/lib/demo-store";
import type { Project, Service } from "@/types";

const img = (v: string, n: string) => `https://res.cloudinary.com/d0kojcth/image/upload/${v}/forma/${n}.webp`;
const TYPES: { id: ProjectType; label: string; image: string }[] = [
  { id: "residential", label: "Residential building", image: img("v1798362047", "casa-oliva") },
  { id: "commercial", label: "Commercial building", image: img("v1798362051", "terra-gallery") },
  { id: "hospitality", label: "Hospitality project", image: img("v1798362048", "azure-retreat") },
  { id: "interior", label: "Interior design", image: img("v1798362050", "maison-lumiere") },
  { id: "renovation", label: "Renovation", image: "https://res.cloudinary.com/d0kojcth/image/upload/c_fill,w_1200,h_900,g_west/v1798362050/forma/maison-lumiere.webp" },
  { id: "landscape", label: "Landscape design", image: "https://res.cloudinary.com/d0kojcth/image/upload/c_fill,w_1200,h_900,g_east/v1798362047/forma/casa-oliva.webp" },
];
const STYLES = ["Modern", "Minimalist", "Contemporary", "Mediterranean", "Industrial", "Traditional", "Scandinavian", "Undecided"];
const FINISHES: { id: FinishLevel; label: string; text: string; features: string[] }[] = [
  { id: "standard", label: "Standard", text: "Practical materials and functional finishes.", features: ["Quality standard materials", "Functional fittings", "Clean, durable detailing"] },
  { id: "premium", label: "Premium", text: "Higher-quality materials, custom detailing and upgraded finishes.", features: ["Natural stone & solid timber", "Custom joinery", "Designer lighting & fittings"] },
  { id: "luxury", label: "Luxury", text: "Bespoke materials, specialized craftsmanship and refined detailing.", features: ["Bespoke everything", "Specialist craftspeople", "Imported feature materials"] },
];
const STEP_TITLES = ["Project type", "Project details", "Style", "Finish", "Additional services", "Budget & timeline", "Inspiration", "Estimate", "Contact & review"];
type Draft = {
  projectType: ProjectType; country: string; city: string; area: string; unit: "sqft" | "sqm";
  floors: string; bedrooms: string; bathrooms: string; stage: string; businessUse: string;
  condition: string; rooms: string; style: string; finish: FinishLevel; services: string[];
  budget: string; flexible: boolean; startDate: string; timeframe: string; requirements: string;
};
const emptyDraft: Draft = {
  projectType: "residential", country: "", city: "", area: "", unit: "sqft", floors: "1",
  bedrooms: "3", bathrooms: "2", stage: "Just an idea", businessUse: "", condition: "Needs full renovation",
  rooms: "", style: "Undecided", finish: "premium", services: [], budget: "", flexible: true,
  startDate: "", timeframe: "6–12 months", requirements: "",
};
type Upload = { file: File; url?: string };
const inputCls = "w-full border border-line bg-white px-4 py-3.5 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/25";
const labelCls = "mb-2 block font-medium";

export default function QuoteFlow({ projects, services }: { projects: Project[]; services: Service[] }) {
  const params = useSearchParams();
  const refProject = projects.find((p) => p.slug === params.get("project"));
  const refService = services.find((s) => s.slug === params.get("service"));
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(() => {
    if (refProject) {
      const typeMap: Record<string, ProjectType> = { Residential: "residential", Hospitality: "hospitality", Commercial: "commercial", "Interior Design": "interior" };
      const areaM2 = parseInt(refProject.area.replace(/[^0-9]/g, ""), 10);
      return { ...emptyDraft, projectType: typeMap[refProject.category] ?? "residential",
        style: refProject.architecturalStyle.includes("Mediterranean") ? "Mediterranean" : "Contemporary",
        area: areaM2 ? String(areaM2) : "", unit: "sqm", country: refProject.country, city: refProject.location };
    }
    if (refService) {
      const serviceMap: Record<string, Partial<Draft>> = {
        "architectural-design": { projectType: "residential" }, "interior-design": { projectType: "interior" },
        construction: { projectType: "residential", services: ["supervision"] }, renovation: { projectType: "renovation" },
        "landscape-design": { projectType: "landscape" }, "3d-visualization": { services: ["3d-visualization"] },
      };
      return { ...emptyDraft, ...(serviceMap[refService.slug] ?? {}) };
    }
    return emptyDraft;
  });
  const [reference, setReference] = useState<Project | undefined>(refProject);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [uploadError, setUploadError] = useState("");
  const [contact, setContact] = useState({ name: "", email: "", phone: "", method: "Email", notes: "", consent: false });
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [, setPricingTick] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  useEffect(() => { // apply admin pricing overrides to the public calculator
    try {
      const demo = loadState();
      Object.assign(pricingConfig.ratesPerSqFt, demo.pricing.rates);
      Object.assign(pricingConfig.finishMultipliers, demo.pricing.multipliers);
      pricingConfig.rangeSpread = demo.pricing.rangePercent / 100;
      demo.pricing.servicePricing.forEach((sp) => {
        const target = pricingConfig.additionalServices.find((x) => x.id === sp.id);
        if (target) target.value = sp.value;
      });
      // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
      setPricingTick((t) => t + 1);
    } catch { /* ignore */ }
  }, []);
  useEffect(() => { // restore saved draft when no URL prefill
    if (refProject || refService) return;
    try {
      const saved = localStorage.getItem("forma-quote-draft");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setDraft({ ...emptyDraft, ...JSON.parse(saved) });
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { // persist non-sensitive draft only
    try { localStorage.setItem("forma-quote-draft", JSON.stringify(draft)); } catch { /* ignore */ }
  }, [draft]);
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "smooth" }); }, [step, confirmation]);

  const areaNum = parseFloat(draft.area) || 0;
  const estimate = useMemo(() => calculateEstimate({
    projectType: draft.projectType, area: areaNum, unit: draft.unit,
    finish: draft.finish, additionalServices: draft.services,
  }), [draft.projectType, areaNum, draft.unit, draft.finish, draft.services]);
  const budgetNum = parseFloat(draft.budget.replace(/[^0-9.]/g, "")) || 0;

  const validate = (s: number): string[] => {
    const e: string[] = [];
    if (s === 1) {
      if (!draft.country.trim()) e.push("Please enter the project country.");
      if (!draft.city.trim()) e.push("Please enter the city.");
      if (!(areaNum > 0) || areaNum > 1000000) e.push("Enter a valid total built-up area greater than zero.");
      const floors = parseInt(draft.floors, 10);
      if (!(floors >= 1 && floors <= 60)) e.push("Number of floors must be between 1 and 60.");
    }
    if (s === 8) {
      if (contact.name.trim().length < 2) e.push("Please enter your full name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) e.push("Please enter a valid email address.");
      if (!contact.consent) e.push("Please accept the privacy notice to submit.");
    }
    return e;
  };
  const next = () => {
    const e = validate(step);
    setErrors(e);
    if (!e.length) setStep((s) => Math.min(8, s + 1));
  };
  const addFiles = (files: FileList | File[]) => {
    setUploadError("");
    const incoming = Array.from(files);
    const nextUploads = [...uploads];
    for (const file of incoming) {
      if (nextUploads.length >= 5) { setUploadError("Maximum five files."); break; }
      if (!/\.(jpe?g|png|webp|pdf)$/i.test(file.name)) { setUploadError(`${file.name}: only JPG, PNG, WebP or PDF files are supported.`); continue; }
      if (file.size > 10 * 1024 * 1024) { setUploadError(`${file.name} is larger than 10 MB.`); continue; }
      if (nextUploads.some((u) => u.file.name === file.name && u.file.size === file.size)) { setUploadError(`${file.name} is already added.`); continue; }
      nextUploads.push({ file, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined });
    }
    setUploads(nextUploads);
  };
  const removeUpload = (i: number) => {
    const u = uploads[i];
    if (u.url) URL.revokeObjectURL(u.url);
    setUploads(uploads.filter((_, j) => j !== i));
  };
  const resetAll = () => {
    if (!window.confirm("Clear this quotation draft and start again?")) return;
    uploads.forEach((u) => u.url && URL.revokeObjectURL(u.url));
    setUploads([]); setDraft(emptyDraft); setReference(undefined); setConfirmation(null); setStep(0);
    try { localStorage.removeItem("forma-quote-draft"); } catch { /* ignore */ }
  };
  const submit = async () => {
    const e = validate(8);
    setErrors(e);
    if (e.length || submitting) return;
    setSubmitting(true);
    const res = await submitQuote({
      projectType: draft.projectType, referenceProject: reference?.slug, style: draft.style,
      finish: draft.finish, estimate, contact,
    });
    addQuoteAndInquiry(
      { id: `q-${Date.now()}`, reference: res.reference, customer: contact.name, email: contact.email,
        projectType: TYPES.find((t) => t.id === draft.projectType)?.label ?? draft.projectType,
        location: `${draft.city}, ${draft.country}`, areaSqFt: Math.round(estimate.areaSqFt),
        style: draft.style, finish: draft.finish,
        services: estimate.serviceLines.map((l) => l.label), total: Math.round(estimate.total),
        rangeLow: Math.round(estimate.rangeLow), rangeHigh: Math.round(estimate.rangeHigh),
        date: new Date().toISOString().slice(0, 10), status: "Submitted", notes: "", adjustment: 0,
        requirements: draft.requirements },
      { id: `inq-${Date.now()}`, name: contact.name, email: contact.email, phone: contact.phone,
        projectType: TYPES.find((t) => t.id === draft.projectType)?.label ?? draft.projectType,
        location: `${draft.city}, ${draft.country}`,
        budget: draft.flexible ? "Flexible" : formatUSD(budgetNum),
        date: new Date().toISOString().slice(0, 10), status: "New", notes: [],
        preferences: `${draft.style} style, ${draft.finish} finish. ${contact.notes}` },
    );
    setSubmitting(false);
    setConfirmation(res.reference);
  };
  const pdfLines = (ref: string) => [
    `Reference: ${ref}`, `Date: ${new Date().toLocaleDateString("en-GB")}`,
    "", "## Customer", `Name: ${contact.name}`, `Email: ${contact.email}`,
    contact.phone ? `Phone: ${contact.phone}` : "Phone: -",
    `Preferred contact: ${contact.method}`,
    "", "## Project",
    `Type: ${TYPES.find((t) => t.id === draft.projectType)?.label}`,
    reference ? `Inspired by: ${reference.title} (${reference.location}, ${reference.country})` : "Reference project: -",
    `Location: ${draft.city}, ${draft.country}`,
    `Total built-up area: ${draft.area} ${draft.unit === "sqm" ? "m2" : "sq ft"} (${Math.round(estimate.areaSqFt).toLocaleString()} sq ft)`,
    `Floors: ${draft.floors}`, `Style: ${draft.style}`, `Finish: ${draft.finish}`,
    `Stage: ${draft.stage}`, `Preferred start: ${draft.startDate || "Flexible"}`,
    `Timeframe: ${draft.timeframe}`,
    "", "## Selected services",
    ...estimate.serviceLines.map((l) => `- ${l.label}${l.included ? " (included)" : `: ${formatUSD(l.amount)}`}`),
    "", "## Cost breakdown (illustrative USD)",
    `Base cost (${Math.round(estimate.areaSqFt).toLocaleString()} sq ft x ${formatUSD(estimate.ratePerSqFt)}): ${formatUSD(estimate.baseCost)}`,
    `Finishing adjustment (x${estimate.finishMultiplier}): ${formatUSD(estimate.finishAdjustment)}`,
    `Additional services: ${formatUSD(estimate.servicesTotal)}`,
    `Estimated total: ${formatUSD(estimate.total)}`,
    `Preliminary range: ${formatUSD(estimate.rangeLow)} - ${formatUSD(estimate.rangeHigh)}`,
    budgetNum ? `Your budget: ${formatUSD(budgetNum)}` : "Your budget: flexible / not specified",
    "", "## Disclaimer",
    "This is a preliminary, illustrative estimate from a concept",
    "demonstration website by ZENVAYR. Rates are fictional examples,",
    "not verified market prices. Actual pricing requires a detailed",
    "professional assessment, site visit and agreed specification.",
  ];

  const summary = (
    <div className="space-y-4 text-[15px]">
      {reference && (
        <div className="relative aspect-[16/9] overflow-hidden">
          <Image src={reference.coverImage} alt={reference.alt} fill sizes="400px" className="object-cover" />
          <span className="absolute bottom-3 left-3 bg-charcoal/75 px-3 py-1 text-sm text-white backdrop-blur">Inspired by {reference.title}</span>
          <button onClick={() => setReference(undefined)} aria-label="Remove reference project"
            className="absolute right-3 top-3 rounded-full bg-charcoal/75 p-1.5 text-white"><X size={15} /></button>
        </div>
      )}
      <dl className="space-y-2.5">
        {[
          ["Project", TYPES.find((t) => t.id === draft.projectType)?.label ?? ""],
          ["Location", draft.city || draft.country ? `${draft.city}${draft.city && draft.country ? ", " : ""}${draft.country}` : "Not set yet"],
          ["Area", areaNum ? `${draft.area} ${draft.unit === "sqm" ? "m²" : "sq ft"}` : "Not set yet"],
          ["Style", draft.style], ["Finish", FINISHES.find((f) => f.id === draft.finish)?.label ?? ""],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
        ))}
      </dl>
      <div className="border-t border-line pt-4">
        <p className="text-sm uppercase tracking-[.16em] text-muted">Preliminary range</p>
        <p className="display mt-1 text-3xl">{areaNum ? `${formatUSD(estimate.rangeLow)} – ${formatUSD(estimate.rangeHigh)}` : "Add your area"}</p>
        <p className="mt-1 text-sm text-muted">Illustrative USD demo rates — not verified market prices.</p>
      </div>
      <button onClick={resetAll} className="flex items-center gap-2 text-sm font-medium text-muted hover:text-red-600">
        <RotateCcw size={15} /> Clear draft & start again
      </button>
    </div>
  );

  if (confirmation) {
    return (
      <section className="shell max-w-3xl pb-24 pt-36 text-center md:pt-44">
        <motion.div initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }}>
          <CheckCircle2 size={72} className="mx-auto text-primary-hover" />
        </motion.div>
        <h1 ref={headingRef} tabIndex={-1} className="display mt-8 text-[clamp(2.6rem,7vw,4.5rem)] outline-none">Your estimate is ready.</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
          Demonstration reference <strong className="text-ink">{confirmation}</strong>. This was a
          simulated submission — nothing was emailed or sent to a real company.
        </p>
        <div className="mx-auto mt-10 max-w-xl border border-line bg-surface/60 p-8 text-left">{summary}</div>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <button onClick={() => downloadPdf(`forma-estimate-${confirmation}.pdf`, "Preliminary estimate", pdfLines(confirmation))}
            className="btn btn-primary !px-8 !py-4"><Download size={18} /> Download PDF</button>
          <Link href="/" className="btn btn-dark !px-8 !py-4">Return to homepage</Link>
          <button onClick={resetAll} className="btn btn-dark !px-8 !py-4">Start another estimate</button>
        </div>
      </section>
    );
  }

  const headings = [
    "What are you planning?", "Tell us about your space.", "Which style feels right for you?",
    "Choose your preferred finish.", "What else would you like included?", "When would you like to begin?",
    "Share your inspiration.", "Your preliminary estimate", "Where can we reach you?",
  ];
  return (
    <section className="shell pb-24 pt-32 md:pt-40">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Smart quotation · Step {step + 1} of 9 — {STEP_TITLES[step]}</p>
          <h1 ref={headingRef} tabIndex={-1} className="display mt-4 text-[clamp(2.4rem,6vw,4.5rem)] outline-none">{headings[step]}</h1>
        </div>
        <Link href="/" className="text-sm font-medium text-muted underline decoration-primary decoration-2 underline-offset-4">Return to website</Link>
      </div>
      <div className="mt-8 h-1 bg-surface" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={9} aria-label="Quotation progress">
        <motion.div className="h-full bg-primary" animate={{ width: `${((step + 1) / 9) * 100}%` }} transition={{ duration: .5, ease: [.22, 1, .36, 1] }} />
      </div>
      {refService && step === 0 && (
        <p className="mt-6 border border-line bg-surface/60 px-5 py-4">
          You arrived via <strong>{refService.title}</strong> — we have preselected the closest options for you. Change anything freely.
        </p>
      )}
      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_360px] lg:gap-16">
        <div>
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -32 }} transition={{ duration: .4, ease: [.22, 1, .36, 1] }}>
              {step === 0 && (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" role="radiogroup" aria-label="Project type">
                  {TYPES.map((t) => (
                    <button key={t.id} role="radio" aria-checked={draft.projectType === t.id} onClick={() => set({ projectType: t.id })}
                      className={`group relative aspect-[4/3] overflow-hidden text-left outline-none transition focus-visible:ring-4 focus-visible:ring-primary/50 ${draft.projectType === t.id ? "ring-4 ring-primary" : ""}`}>
                      <Image src={t.image} alt="" fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
                      <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                        <span className="display text-2xl">{t.label}</span>
                        {draft.projectType === t.id && <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-charcoal"><Check size={17} /></span>}
                      </span>
                      <span className="absolute left-4 top-4 bg-charcoal/70 px-2.5 py-1 text-xs text-white backdrop-blur">{formatUSD(pricingConfig.ratesPerSqFt[t.id])}/sq ft demo</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 1 && (
                <div className="grid gap-6 sm:grid-cols-2">
                  <label className="block"><span className={labelCls}>Country</span>
                    <input value={draft.country} onChange={(e) => set({ country: e.target.value })} className={inputCls} placeholder="e.g. Spain" /></label>
                  <label className="block"><span className={labelCls}>City</span>
                    <input value={draft.city} onChange={(e) => set({ city: e.target.value })} className={inputCls} placeholder="e.g. Mallorca" /></label>
                  <div>
                    <span className={labelCls}>Total built-up area</span>
                    <div className="flex">
                      <input value={draft.area} inputMode="decimal" onChange={(e) => set({ area: e.target.value.replace(/[^0-9.]/g, "") })}
                        className={`${inputCls} !w-auto flex-1`} placeholder="e.g. 250" aria-label="Total built-up area" />
                      <div className="flex shrink-0 border border-l-0 border-line" role="group" aria-label="Area unit">
                        {(["sqm", "sqft"] as const).map((u) => (
                          <button key={u} onClick={() => set({ unit: u })} aria-pressed={draft.unit === u}
                            className={`px-4 font-medium ${draft.unit === u ? "bg-charcoal text-white" : "bg-white text-muted"}`}>{u === "sqm" ? "m²" : "sq ft"}</button>
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-muted">Total built-up area already includes all floors — so you are never charged twice for the same area.</p>
                  </div>
                  <label className="block"><span className={labelCls}>Number of floors</span>
                    <input value={draft.floors} inputMode="numeric" onChange={(e) => set({ floors: e.target.value.replace(/[^0-9]/g, "") })} className={inputCls} /></label>
                  {draft.projectType === "residential" && (<>
                    <label className="block"><span className={labelCls}>Bedrooms</span>
                      <input value={draft.bedrooms} inputMode="numeric" onChange={(e) => set({ bedrooms: e.target.value.replace(/[^0-9]/g, "") })} className={inputCls} /></label>
                    <label className="block"><span className={labelCls}>Bathrooms</span>
                      <input value={draft.bathrooms} inputMode="numeric" onChange={(e) => set({ bathrooms: e.target.value.replace(/[^0-9]/g, "") })} className={inputCls} /></label>
                  </>)}
                  {(draft.projectType === "commercial" || draft.projectType === "hospitality") && (
                    <label className="block sm:col-span-2"><span className={labelCls}>Intended business use</span>
                      <input value={draft.businessUse} onChange={(e) => set({ businessUse: e.target.value })} className={inputCls} placeholder="e.g. boutique hotel, gallery, offices" /></label>
                  )}
                  {draft.projectType === "renovation" && (
                    <label className="block sm:col-span-2"><span className={labelCls}>Existing property condition</span>
                      <select value={draft.condition} onChange={(e) => set({ condition: e.target.value })} className={inputCls}>
                        {["Light refresh", "Needs full renovation", "Structural work required", "Heritage / protected building"].map((o) => <option key={o}>{o}</option>)}
                      </select></label>
                  )}
                  {draft.projectType === "interior" && (
                    <label className="block sm:col-span-2"><span className={labelCls}>Rooms involved</span>
                      <input value={draft.rooms} onChange={(e) => set({ rooms: e.target.value })} className={inputCls} placeholder="e.g. living room, kitchen, two bathrooms" /></label>
                  )}
                  {draft.projectType === "landscape" && (
                    <p className="border border-line bg-surface/60 px-5 py-4 sm:col-span-2">For landscaping, enter the outdoor area above — terraces, garden and pool surround included.</p>
                  )}
                  <label className="block sm:col-span-2"><span className={labelCls}>Current project stage</span>
                    <select value={draft.stage} onChange={(e) => set({ stage: e.target.value })} className={inputCls}>
                      {["Just an idea", "I own the land / property", "Drawings already exist", "Planning approved", "Ready to build"].map((o) => <option key={o}>{o}</option>)}
                    </select></label>
                </div>
              )}
              {step === 2 && (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" role="radiogroup" aria-label="Architectural style">
                  {STYLES.map((style, i) => {
                    const pics = [img("v1798362049", "alpine-house"), img("v1798362050", "maison-lumiere"), img("v1798362051", "terra-gallery"), img("v1798362047", "casa-oliva"), img("v1798362051", "terra-gallery"), img("v1798362049", "alpine-house"), img("v1798362050", "maison-lumiere"), img("v1798362052", "studio")];
                    return (
                      <button key={style} role="radio" aria-checked={draft.style === style} onClick={() => set({ style })}
                        className={`group relative aspect-[4/5] overflow-hidden text-left outline-none focus-visible:ring-4 focus-visible:ring-primary/50 ${draft.style === style ? "ring-4 ring-primary" : ""}`}>
                        <Image src={pics[i]} alt="" fill sizes="(max-width:640px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                        <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
                        <span className="display absolute bottom-4 left-4 text-2xl text-white">{style}</span>
                        {draft.style === style && <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-charcoal"><Check size={17} /></span>}
                      </button>
                    );
                  })}
                </div>
              )}
              {step === 3 && (
                <div className="grid gap-5 md:grid-cols-3" role="radiogroup" aria-label="Finishing quality">
                  {FINISHES.map((f) => (
                    <button key={f.id} role="radio" aria-checked={draft.finish === f.id} onClick={() => set({ finish: f.id })}
                      className={`border p-7 text-left outline-none transition focus-visible:ring-4 focus-visible:ring-primary/50 ${draft.finish === f.id ? "border-primary bg-primary/5 ring-2 ring-primary" : "border-line bg-white hover:border-ink/40"}`}>
                      <span className="flex items-center justify-between">
                        <span className="display text-3xl">{f.label}</span>
                        {draft.finish === f.id && <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-charcoal"><Check size={17} /></span>}
                      </span>
                      <span className="mt-2 block text-muted">{f.text}</span>
                      <span className="mt-5 block space-y-2">
                        {f.features.map((feat) => (
                          <span key={feat} className="flex items-start gap-2.5 text-[15px]"><Check size={16} className="mt-0.5 shrink-0 text-primary-hover" />{feat}</span>
                        ))}
                      </span>
                      <span className="mt-6 block border-t border-line pt-4 font-semibold">
                        ×{pricingConfig.finishMultipliers[f.id].toFixed(2)} demo rate
                        {areaNum > 0 && <span className="block text-sm font-normal text-muted">≈ {formatUSD(calculateEstimate({ projectType: draft.projectType, area: areaNum, unit: draft.unit, finish: f.id, additionalServices: draft.services }).total)} total</span>}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {step === 4 && (
                <div className="space-y-3">
                  {pricingConfig.additionalServices.map((s) => {
                    const included = pricingConfig.includedServices[draft.projectType].includes(s.id);
                    const checked = included || draft.services.includes(s.id);
                    return (
                      <button key={s.id} disabled={included} aria-pressed={checked}
                        onClick={() => set({ services: checked ? draft.services.filter((x) => x !== s.id) : [...draft.services, s.id] })}
                        className={`flex w-full items-center justify-between gap-4 border px-6 py-5 text-left outline-none transition focus-visible:ring-4 focus-visible:ring-primary/50 ${checked ? "border-primary bg-primary/5" : "border-line bg-white hover:border-ink/40"} ${included ? "cursor-default opacity-80" : ""}`}>
                        <span className="flex items-center gap-4">
                          <span className={`flex h-7 w-7 items-center justify-center rounded-full border ${checked ? "border-primary bg-primary text-charcoal" : "border-line text-transparent"}`}><Check size={16} /></span>
                          <span className="font-medium">{s.label}</span>
                        </span>
                        <span className="text-sm text-muted">{included ? "Included in your project type" : s.kind === "flat" ? `+ ${formatUSD(s.value)}` : `+ ${s.value}% of adjusted base`}</span>
                      </button>
                    );
                  })}
                  <p className="text-sm text-muted">Services already included in your project type are never charged twice.</p>
                </div>
              )}
              {step === 5 && (
                <div className="grid gap-6 sm:grid-cols-2">
                  <label className="block"><span className={labelCls}>Preferred budget (USD, optional)</span>
                    <input value={draft.budget} inputMode="numeric" disabled={draft.flexible}
                      onChange={(e) => set({ budget: e.target.value.replace(/[^0-9]/g, "") })}
                      className={`${inputCls} disabled:opacity-50`} placeholder="e.g. 250000" /></label>
                  <label className="flex items-center gap-3 pt-9">
                    <input type="checkbox" checked={draft.flexible} onChange={(e) => set({ flexible: e.target.checked })} className="h-5 w-5 accent-[#FF8A00]" />
                    <span>My budget is flexible — show me what is possible</span>
                  </label>
                  <label className="block"><span className={labelCls}>Expected starting date</span>
                    <input type="date" value={draft.startDate} onChange={(e) => set({ startDate: e.target.value })} className={inputCls} /></label>
                  <label className="block"><span className={labelCls}>Preferred completion timeframe</span>
                    <select value={draft.timeframe} onChange={(e) => set({ timeframe: e.target.value })} className={inputCls}>
                      {["Under 6 months", "6–12 months", "12–24 months", "Over 24 months", "No fixed deadline"].map((o) => <option key={o}>{o}</option>)}
                    </select></label>
                  <label className="block sm:col-span-2"><span className={labelCls}>Additional requirements</span>
                    <textarea value={draft.requirements} onChange={(e) => set({ requirements: e.target.value })} rows={4} className={inputCls}
                      placeholder="Pool, guest house, home office, accessibility needs…" /></label>
                </div>
              )}
              {step === 6 && (
                <div>
                  <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
                    className="flex cursor-pointer flex-col items-center border-2 border-dashed border-line bg-white px-6 py-14 text-center transition hover:border-primary">
                    <UploadCloud size={44} className="text-primary-hover" />
                    <span className="display mt-4 text-2xl">Drag & drop reference images</span>
                    <span className="mt-2 text-sm text-muted">or click to browse · JPG, PNG, WebP or PDF · max 5 files, 10 MB each</span>
                    <span className="mt-1 text-sm text-muted">Files stay in your browser during this demonstration — nothing is uploaded.</span>
                    <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf" className="sr-only"
                      onChange={(e) => e.target.files && addFiles(e.target.files)} />
                  </label>
                  {uploadError && <p role="alert" className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-red-700">{uploadError}</p>}
                  {uploads.length > 0 && (
                    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                      {uploads.map((u, i) => (
                        <li key={u.file.name + u.file.size} className="flex items-center gap-4 border border-line bg-white p-3">
                          {u.url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={u.url} alt={`Preview of ${u.file.name}`} className="h-16 w-20 shrink-0 object-cover" />
                          ) : (
                            <span className="flex h-16 w-20 shrink-0 items-center justify-center bg-surface"><FileText className="text-primary-hover" /></span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium">{u.file.name}</span>
                            <span className="text-sm text-muted">{(u.file.size / 1024 / 1024).toFixed(2)} MB · in browser only</span>
                          </span>
                          <button onClick={() => removeUpload(i)} aria-label={`Remove ${u.file.name}`} className="p-2 text-muted hover:text-red-600"><Trash2 size={18} /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-4 text-sm text-muted">Optional — you can continue without adding files.</p>
                </div>
              )}
              {step === 7 && (
                <div>
                  <div className="border border-line bg-white p-7 md:p-9">
                    <dl className="space-y-3.5">
                      {[
                        ["Project type", TYPES.find((t) => t.id === draft.projectType)?.label ?? ""],
                        ["Area", `${draft.area} ${draft.unit === "sqm" ? "m²" : "sq ft"} (${Math.round(estimate.areaSqFt).toLocaleString()} sq ft)`],
                        ["Style", draft.style],
                        ["Finishing quality", `${FINISHES.find((f) => f.id === draft.finish)?.label} (×${estimate.finishMultiplier})`],
                        ["Base cost", formatUSD(estimate.baseCost)],
                        ["Finishing adjustment", `+ ${formatUSD(estimate.finishAdjustment)}`],
                        ["Additional services", `+ ${formatUSD(estimate.servicesTotal)}`],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-6 border-b border-line pb-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
                      ))}
                      {estimate.serviceLines.map((l) => (
                        <div key={l.id} className="flex justify-between gap-6 text-[15px]"><dt className="text-muted">— {l.label}</dt><dd>{l.included ? "Included" : formatUSD(l.amount)}</dd></div>
                      ))}
                    </dl>
                    <p className="display mt-8 text-[clamp(2rem,5vw,3.4rem)]">{formatUSD(estimate.rangeLow)} – {formatUSD(estimate.rangeHigh)}</p>
                    <p className="mt-2 text-muted">Preliminary range (±10% around {formatUSD(estimate.total)}). Illustrative USD demo rates — actual pricing requires a detailed professional assessment.</p>
                    {budgetNum > 0 && (
                      <p className="mt-4 border border-line bg-surface/60 px-5 py-4">
                        Your budget: <strong>{formatUSD(budgetNum)}</strong> —{" "}
                        {budgetNum >= estimate.rangeLow
                          ? "within reach of this estimate range."
                          : `${formatUSD(estimate.rangeLow - budgetNum)} below the low end. Adjusting area or finish can close the gap.`}
                      </p>
                    )}
                  </div>
                  <h2 className="display mt-12 text-3xl">Compare finishes for this project</h2>
                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    {compareFinishes({ projectType: draft.projectType, area: areaNum, unit: draft.unit, additionalServices: draft.services }).map(({ finish, estimate: e }) => (
                      <button key={finish} onClick={() => set({ finish })} aria-pressed={draft.finish === finish}
                        className={`border p-6 text-left outline-none transition focus-visible:ring-4 focus-visible:ring-primary/50 ${draft.finish === finish ? "border-primary bg-primary/5 ring-2 ring-primary" : "border-line bg-white hover:border-ink/40"}`}>
                        <span className="display block text-2xl capitalize">{finish}</span>
                        <span className="mt-2 block font-semibold">{formatUSD(e.rangeLow)} – {formatUSD(e.rangeHigh)}</span>
                        <span className="mt-1 block text-sm text-muted">{draft.finish === finish ? "Selected" : "Tap to select"}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {step === 8 && (
                <div>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <label className="block"><span className={labelCls}>Full name</span>
                      <input value={contact.name} onChange={(e) => { setContact({ ...contact, name: e.target.value }); setErrors([]); }} autoComplete="name" className={inputCls} /></label>
                    <label className="block"><span className={labelCls}>Email address</span>
                      <input value={contact.email} type="email" onChange={(e) => { setContact({ ...contact, email: e.target.value }); setErrors([]); }} autoComplete="email" className={inputCls} /></label>
                    <label className="block"><span className={labelCls}>Phone number</span>
                      <input value={contact.phone} type="tel" onChange={(e) => setContact({ ...contact, phone: e.target.value })} autoComplete="tel" className={inputCls} /></label>
                    <label className="block"><span className={labelCls}>Preferred contact method</span>
                      <select value={contact.method} onChange={(e) => setContact({ ...contact, method: e.target.value })} className={inputCls}>
                        {["Email", "Phone call", "WhatsApp", "Video call"].map((o) => <option key={o}>{o}</option>)}
                      </select></label>
                    <label className="block sm:col-span-2"><span className={labelCls}>Additional notes</span>
                      <textarea value={contact.notes} rows={3} onChange={(e) => setContact({ ...contact, notes: e.target.value })} className={inputCls} /></label>
                  </div>
                  <div className="mt-10 border border-line bg-white p-7">
                    <h2 className="display text-3xl">Review your project</h2>
                    {[
                      ["Project", `${TYPES.find((t) => t.id === draft.projectType)?.label} · ${draft.city}, ${draft.country}`, 0],
                      ["Details", `${draft.area} ${draft.unit === "sqm" ? "m²" : "sq ft"} · ${draft.floors} floor(s) · ${draft.stage}`, 1],
                      ["Style & finish", `${draft.style} · ${draft.finish}`, 2],
                      ["Services", estimate.serviceLines.map((l) => l.label).join(", ") || "None", 4],
                      ["Budget & timeline", `${draft.flexible ? "Flexible budget" : formatUSD(budgetNum)} · ${draft.timeframe}`, 5],
                      ["Inspiration files", `${uploads.length} file(s) in browser`, 6],
                      ["Estimate", `${formatUSD(estimate.rangeLow)} – ${formatUSD(estimate.rangeHigh)}`, 7],
                    ].map(([k, v, s]) => (
                      <div key={k as string} className="flex items-baseline justify-between gap-6 border-b border-line py-3.5 last:border-0">
                        <span className="text-muted">{k}</span>
                        <span className="flex items-baseline gap-4 text-right"><span className="font-medium">{v}</span>
                          <button onClick={() => setStep(s as number)} className="text-sm font-medium text-primary-hover underline underline-offset-4">Edit</button></span>
                      </div>
                    ))}
                  </div>
                  <label className="mt-8 flex items-start gap-3">
                    <input type="checkbox" checked={contact.consent} onChange={(e) => { setContact({ ...contact, consent: e.target.checked }); setErrors([]); }}
                      className="mt-1 h-5 w-5 shrink-0 accent-[#FF8A00]" />
                    <span className="text-[15px] text-muted">
                      I agree to the demonstration <Link href="/privacy" className="font-medium text-ink underline decoration-primary decoration-2 underline-offset-4">privacy notice</Link> and
                      understand this submission is simulated — no email is sent and no real company receives my details.
                    </span>
                  </label>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          {errors.length > 0 && (
            <div role="alert" className="mt-8 border border-red-300 bg-red-50 px-5 py-4 text-red-700">
              {errors.map((e) => <p key={e}>{e}</p>)}
            </div>
          )}
          <div className="sticky bottom-0 mt-12 flex items-center justify-between gap-4 bg-cream/95 py-4 backdrop-blur lg:static lg:bg-transparent lg:backdrop-blur-0">
            <button onClick={() => { setErrors([]); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0}
              className="btn btn-dark disabled:cursor-not-allowed disabled:opacity-40"><ArrowLeft size={17} /> Previous</button>
            {step < 8 ? (
              <button onClick={next} className="btn btn-primary !px-8 !py-4">Continue <ArrowRight size={17} /></button>
            ) : (
              <button onClick={submit} disabled={submitting} className="btn btn-primary !px-8 !py-4 disabled:opacity-60">
                {submitting ? <><Loader2 size={18} className="animate-spin" /> Submitting…</> : <>Submit estimate request <ArrowRight size={17} /></>}
              </button>
            )}
          </div>
        </div>
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <button onClick={() => setSummaryOpen(!summaryOpen)} aria-expanded={summaryOpen}
            className="flex w-full items-center justify-between border border-line bg-white px-6 py-4 font-semibold lg:hidden">
            Project summary <span>{summaryOpen ? "−" : "+"}</span>
          </button>
          <div className={`${summaryOpen ? "block" : "hidden"} border border-line bg-white p-6 lg:block lg:p-7`}>
            <h2 className="display mb-5 hidden text-3xl lg:block">Your project</h2>
            {summary}
          </div>
        </aside>
      </div>
    </section>
  );
}
