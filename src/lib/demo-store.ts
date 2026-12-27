"use client";
// Shared fictional demo data layer. Browser-local only — NOT a real shared
// production database. Phase 2 replaces this with Neon/Prisma APIs.
import { projects as seedProjects } from "@/data/projects";
import { services as seedServices } from "@/data/services";
import { pricingConfig } from "@/lib/pricing";
import type { Project, Service } from "@/types";

export type InquiryStatus = "New" | "Contacted" | "Consultation scheduled" | "Proposal sent" | "Won" | "Lost";
export type QuoteStatus = "Draft" | "Submitted" | "Under review" | "Approved" | "Rejected";
export type Inquiry = {
  id: string; name: string; email: string; phone: string; projectType: string;
  location: string; budget: string; date: string; status: InquiryStatus;
  notes: { date: string; text: string }[]; preferences: string;
};
export type QuoteRecord = {
  id: string; reference: string; customer: string; email: string; projectType: string;
  location: string; areaSqFt: number; style: string; finish: string;
  services: string[]; total: number; rangeLow: number; rangeHigh: number;
  date: string; status: QuoteStatus; notes: string; adjustment: number;
  requirements: string;
};
export type PricingState = {
  rates: Record<string, number>; multipliers: Record<string, number>;
  rangePercent: number; currency: string;
  servicePricing: { id: string; label: string; kind: string; value: number }[];
};
export type DemoState = {
  projects: Project[]; services: (Service & { active: boolean })[];
  inquiries: Inquiry[]; quotes: QuoteRecord[]; pricing: PricingState;
  settings: Record<string, string | boolean>;
};
const KEY = "forma-demo-state-v1";
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10);
export function seedState(): DemoState {
  return {
    projects: seedProjects,
    services: seedServices.map((s) => ({ ...s, active: true })),
    inquiries: [
      { id: "inq-1", name: "Elena Vidal (demo)", email: "elena@example.com", phone: "+34 600 111 222", projectType: "Residential building", location: "Mallorca, Spain", budget: "$650,000", date: daysAgo(1), status: "New", notes: [], preferences: "Mediterranean style, olive trees on plot, pool." },
      { id: "inq-2", name: "Marc Dubois (demo)", email: "marc@example.com", phone: "+33 6 00 00 00 00", projectType: "Interior design", location: "Barcelona, Spain", budget: "$85,000", date: daysAgo(3), status: "Contacted", notes: [{ date: daysAgo(2), text: "Sent portfolio and process overview." }], preferences: "Bright apartment, oak and stone." },
      { id: "inq-3", name: "Sofia Almeida (demo)", email: "sofia@example.com", phone: "+351 900 000 000", projectType: "Hospitality project", location: "Porto, Portugal", budget: "$1,200,000", date: daysAgo(6), status: "Consultation scheduled", notes: [{ date: daysAgo(5), text: "Site visit booked." }], preferences: "60-seat restaurant, open kitchen." },
      { id: "inq-4", name: "Jonas Weber (demo)", email: "jonas@example.com", phone: "+49 170 0000000", projectType: "Renovation", location: "Lisbon, Portugal", budget: "$240,000", date: daysAgo(12), status: "Proposal sent", notes: [], preferences: "Gallery conversion, daylight control." },
      { id: "inq-5", name: "Amelia Hart (demo)", email: "amelia@example.com", phone: "+44 7000 000000", projectType: "Residential building", location: "Dolomites, Italy", budget: "$780,000", date: daysAgo(20), status: "Won", notes: [{ date: daysAgo(18), text: "Contract signed (demo)." }], preferences: "Alpine house, stone and larch." },
      { id: "inq-6", name: "Lucas Meyer (demo)", email: "lucas@example.com", phone: "+49 171 0000000", projectType: "Commercial building", location: "Menorca, Spain", budget: "Flexible", date: daysAgo(35), status: "Lost", notes: [], preferences: "Coastal retreat feasibility." },
      { id: "inq-7", name: "Nora Lindqvist (demo)", email: "nora@example.com", phone: "+46 70 000 0000", projectType: "Landscape design", location: "Mallorca, Spain", budget: "$60,000", date: daysAgo(2), status: "New", notes: [], preferences: "Terraced garden, native planting." },
      { id: "inq-8", name: "Tomás Rivera (demo)", email: "tomas@example.com", phone: "+34 611 000 000", projectType: "Interior design", location: "Barcelona, Spain", budget: "$45,000", date: daysAgo(45), status: "Contacted", notes: [], preferences: "Single-room refresh." },
    ],
    quotes: [
      { id: "q-1", reference: "FRM-Q-DEMO01", customer: "Elena Vidal (demo)", email: "elena@example.com", projectType: "Residential building", location: "Mallorca, Spain", areaSqFt: 4521, style: "Mediterranean", finish: "Premium", services: ["Architectural drawings", "3D visualization"], total: 917270, rangeLow: 825543, rangeHigh: 1008997, date: daysAgo(1), status: "Submitted", notes: "", adjustment: 0, requirements: "Pool and guest suite." },
      { id: "q-2", reference: "FRM-Q-DEMO02", customer: "Sofia Almeida (demo)", email: "sofia@example.com", projectType: "Hospitality project", location: "Porto, Portugal", areaSqFt: 4198, style: "Contemporary", finish: "Luxury", services: ["Architectural drawings", "Interior design"], total: 1663200, rangeLow: 1496880, rangeHigh: 1829520, date: daysAgo(5), status: "Under review", notes: "Check kitchen extraction route.", adjustment: 0, requirements: "Open kitchen, 60 seats." },
      { id: "q-3", reference: "FRM-Q-DEMO03", customer: "Marc Dubois (demo)", email: "marc@example.com", projectType: "Interior design", location: "Barcelona, Spain", areaSqFt: 1561, style: "Minimalist", finish: "Premium", services: ["Interior design", "Furniture planning"], total: 139500, rangeLow: 125550, rangeHigh: 153450, date: daysAgo(9), status: "Approved", notes: "", adjustment: 0, requirements: "Keep original mouldings." },
      { id: "q-4", reference: "FRM-Q-DEMO04", customer: "Jonas Weber (demo)", email: "jonas@example.com", projectType: "Renovation", location: "Lisbon, Portugal", areaSqFt: 7319, style: "Industrial", finish: "Standard", services: ["Architectural drawings"], total: 658710, rangeLow: 592839, rangeHigh: 724581, date: daysAgo(15), status: "Draft", notes: "", adjustment: 0, requirements: "Gallery lighting." },
      { id: "q-5", reference: "FRM-Q-DEMO05", customer: "Amelia Hart (demo)", email: "amelia@example.com", projectType: "Residential building", location: "Dolomites, Italy", areaSqFt: 3337, style: "Traditional", finish: "Premium", services: ["Architectural drawings", "Construction supervision"], total: 700000, rangeLow: 630000, rangeHigh: 770000, date: daysAgo(25), status: "Approved", notes: "", adjustment: 0, requirements: "Snow-load roof." },
    ],
    pricing: {
      rates: { ...pricingConfig.ratesPerSqFt },
      multipliers: { ...pricingConfig.finishMultipliers },
      rangePercent: 10, currency: "USD",
      servicePricing: pricingConfig.additionalServices.map((s) => ({ ...s })),
    },
    settings: {
      companyName: "Forma Architecture", email: "studio@forma-architecture.example",
      phone: "+34 971 000 000", address: "Carrer de la Llum 12, 07001 Palma, Mallorca (demo)",
      hours: "Monday–Friday, 9:00–18:00 CET", instagram: "", linkedin: "",
      notifyInquiries: true, notifyQuotes: true, currency: "USD",
    },
  };
}
export function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...seedState(), ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return seedState();
}
export function saveState(state: DemoState) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}
export function resetState(): DemoState {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}
export function addQuoteAndInquiry(quote: QuoteRecord, inquiry: Inquiry) {
  const state = loadState();
  state.quotes = [quote, ...state.quotes];
  state.inquiries = [inquiry, ...state.inquiries];
  saveState(state);
}
export function addInquiry(inquiry: Inquiry) {
  const state = loadState();
  state.inquiries = [inquiry, ...state.inquiries];
  saveState(state);
}
