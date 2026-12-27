"use client";
// Real backend adapter: maps Neon-backed admin APIs into the shapes the
// existing admin UI already renders (design unchanged).
import type { DemoState, InquiryStatus, QuoteStatus } from "@/lib/demo-store";
import { seedState } from "@/lib/demo-store";

async function api(path: string) {
  const res = await fetch(path, { cache: "no-store" });
  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload?.success) throw new Error(payload?.error?.message ?? `Request failed: ${path}`);
  return payload.data;
}
export async function apiMutate(path: string, method: string, body?: unknown) {
  const res = await fetch(path, {
    method, headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload?.success) throw new Error(payload?.error?.message ?? "Request failed");
  return payload.data;
}
const INQUIRY_STATUS: Record<string, InquiryStatus> = {
  NEW: "New", CONTACTED: "Contacted", CONSULTATION_SCHEDULED: "Consultation scheduled",
  PROPOSAL_SENT: "Proposal sent", WON: "Won", LOST: "Lost",
};
const QUOTE_STATUS: Record<string, QuoteStatus> = {
  DRAFT: "Draft", SUBMITTED: "Submitted", UNDER_REVIEW: "Under review",
  APPROVED: "Approved", REJECTED: "Rejected",
};
export const INQUIRY_STATUS_TO_DB = Object.fromEntries(
  Object.entries(INQUIRY_STATUS).map(([k, v]) => [v, k]));
export const QUOTE_STATUS_TO_DB = Object.fromEntries(
  Object.entries(QUOTE_STATUS).map(([k, v]) => [v, k]));

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function loadAdminState(): Promise<DemoState> {
  const base = seedState();
  const [projectsRes, services, inquiriesRes, quotesRes, pricing, settings] = await Promise.all([
    api("/api/admin/projects?limit=100"), api("/api/admin/services"),
    api("/api/admin/inquiries?limit=100"), api("/api/admin/quotes?limit=100"),
    api("/api/admin/pricing"), api("/api/admin/settings"),
  ]);
  const projects = projectsRes.items.map((p: any) => {
    const cover = p.images?.find((i: any) => i.imageType === "COVER") ?? p.images?.[0];
    const before = p.images?.find((i: any) => i.imageType === "BEFORE");
    const after = p.images?.find((i: any) => i.imageType === "AFTER");
    return {
      id: p.id, slug: p.slug, title: p.title, category: p.category?.name ?? "Residential",
      location: p.location, country: p.country, year: p.year, area: p.area, duration: p.duration,
      architecturalStyle: p.architecturalStyle, materials: p.materials ?? [],
      description: p.description, designChallenge: p.designChallenge, designSolution: p.designSolution,
      coverImage: cover?.asset?.secureUrl ?? "", image: cover?.asset?.secureUrl ?? "",
      alt: cover?.altText || p.title,
      galleryImages: (p.images ?? []).filter((i: any) => i.imageType === "GALLERY" || i.imageType === "COVER")
        .map((i: any) => ({ src: i.asset.secureUrl, alt: i.altText, caption: i.caption })),
      beforeImage: before?.asset?.secureUrl, afterImage: after?.asset?.secureUrl,
      featured: p.featured, services: (p.services ?? []).map((s: any) => s.service.slug),
      relatedProjects: [],
      publicationStatus: p.publicationStatus === "PUBLISHED" ? "published" : "draft",
    };
  });
  const activeRules = pricing.rules.filter((r: any) => r.isActive);
  const typeKey = (t: string) => t.toLowerCase();
  return {
    projects,
    services: services.map((s: any, i: number) => ({
      id: String(i + 1).padStart(2, "0"), slug: s.slug, title: s.title,
      description: s.description, longDescription: s.longDescription,
      benefits: s.benefits ?? [], included: s.included ?? [], deliverables: s.deliverables ?? [],
      process: s.process ?? [], faqs: s.faqs ?? [], relatedProjects: [],
      image: s.coverImage, alt: s.title, active: s.isActive, dbId: s.id,
    })),
    inquiries: inquiriesRes.items.map((i: any) => ({
      id: i.id, name: i.fullName, email: i.email, phone: i.phone ?? "",
      projectType: i.inquiryType, location: i.projectLocation ?? "",
      budget: i.budget ?? "Not specified", date: i.createdAt.slice(0, 10),
      status: INQUIRY_STATUS[i.status] ?? "New", notes: [], preferences: i.message ?? "",
      reference: i.referenceNumber,
    })),
    quotes: quotesRes.items.map((q: any) => ({
      id: q.id, reference: q.referenceNumber, customer: q.inquiry?.fullName ?? "",
      email: q.inquiry?.email ?? "", projectType: q.projectType,
      location: `${q.city}, ${q.country}`, areaSqFt: Math.round(Number(q.normalizedAreaSqFt)),
      style: q.architecturalStyle, finish: q.finishingQuality.toLowerCase(),
      services: (q.items ?? []).map((item: any) => item.description),
      total: Number(q.totalCost), rangeLow: Number(q.estimatedMinimum), rangeHigh: Number(q.estimatedMaximum),
      date: q.createdAt.slice(0, 10), status: QUOTE_STATUS[q.status] ?? "Submitted",
      notes: q.internalNotes ?? "", adjustment: Number(q.adjustment), requirements: q.requirements ?? "",
    })),
    pricing: {
      rates: Object.fromEntries(activeRules.map((r: any) => [typeKey(r.projectType), Number(r.baseRate)])),
      multipliers: activeRules[0] ? {
        standard: Number(activeRules[0].standardMultiplier),
        premium: Number(activeRules[0].premiumMultiplier),
        luxury: Number(activeRules[0].luxuryMultiplier),
      } : base.pricing.multipliers,
      rangePercent: activeRules[0] ? Number(activeRules[0].estimateRangePercentage) : 10,
      currency: "USD",
      servicePricing: pricing.services.map((s: any) => ({
        id: s.key, label: s.label,
        kind: s.pricingType === "FLAT" ? "flat" : "percent", value: Number(s.price),
      })),
      ruleIds: Object.fromEntries(activeRules.map((r: any) => [typeKey(r.projectType), r.id])),
    } as DemoState["pricing"],
    settings: settings ? {
      companyName: settings.companyName, email: settings.companyEmail,
      phone: settings.companyPhone, address: settings.companyAddress,
      hours: settings.businessHours, currency: settings.defaultCurrency,
    } : base.settings,
  };
}
