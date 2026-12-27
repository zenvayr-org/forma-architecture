// Demonstration pricing configuration. All values are fictional examples for
// interface demonstration — not verified market prices. Phase 2 serves this
// from GET /api/pricing and recalculates authoritatively on the server.
export type ProjectType = "residential" | "commercial" | "hospitality" | "interior" | "renovation" | "landscape";
export type FinishLevel = "standard" | "premium" | "luxury";
export const pricingConfig = {
  currency: "USD",
  ratesPerSqFt: { residential: 150, commercial: 180, hospitality: 220, interior: 65, renovation: 90, landscape: 35 } as Record<ProjectType, number>,
  finishMultipliers: { standard: 1.0, premium: 1.35, luxury: 1.8 } as Record<FinishLevel, number>,
  rangeSpread: 0.1,
  additionalServices: [
    { id: "drawings", label: "Architectural drawings", kind: "percent", value: 3 },
    { id: "interior-design", label: "Interior design", kind: "percent", value: 5 },
    { id: "3d-visualization", label: "3D visualization", kind: "flat", value: 1800 },
    { id: "landscape-design", label: "Landscape design", kind: "percent", value: 4 },
    { id: "smart-home", label: "Smart home planning", kind: "percent", value: 2.5 },
    { id: "furniture", label: "Furniture planning", kind: "flat", value: 2500 },
    { id: "supervision", label: "Construction supervision", kind: "percent", value: 4 },
  ] as { id: string; label: string; kind: "percent" | "flat"; value: number }[],
  // Services already included in a project type are never charged twice.
  includedServices: {
    residential: ["drawings"], commercial: ["drawings"], hospitality: ["drawings"],
    interior: ["interior-design"], renovation: ["drawings"], landscape: ["landscape-design"],
  } as Record<ProjectType, string[]>,
};
export const SQM_TO_SQFT = 10.7639;
export function toSqFt(area: number, unit: "sqft" | "sqm") {
  return unit === "sqm" ? area * SQM_TO_SQFT : area;
}
export type EstimateInput = {
  projectType: ProjectType; area: number; unit: "sqft" | "sqm";
  finish: FinishLevel; additionalServices: string[];
};
export type Estimate = {
  areaSqFt: number; ratePerSqFt: number; baseCost: number;
  finishMultiplier: number; finishAdjustment: number; adjustedBase: number;
  serviceLines: { id: string; label: string; amount: number; included: boolean }[];
  servicesTotal: number; total: number; rangeLow: number; rangeHigh: number;
};
export function calculateEstimate(input: EstimateInput): Estimate {
  const areaSqFt = Math.max(0, toSqFt(input.area || 0, input.unit));
  const ratePerSqFt = pricingConfig.ratesPerSqFt[input.projectType];
  const baseCost = areaSqFt * ratePerSqFt;
  const finishMultiplier = pricingConfig.finishMultipliers[input.finish];
  const adjustedBase = baseCost * finishMultiplier;
  const included = pricingConfig.includedServices[input.projectType];
  const selected = new Set([...input.additionalServices, ...included]);
  const serviceLines = pricingConfig.additionalServices
    .filter((s) => selected.has(s.id))
    .map((s) => {
      const isIncluded = included.includes(s.id);
      const amount = isIncluded ? 0 : s.kind === "flat" ? s.value : (adjustedBase * s.value) / 100;
      return { id: s.id, label: s.label, amount, included: isIncluded };
    });
  const servicesTotal = serviceLines.reduce((sum, l) => sum + l.amount, 0);
  const total = adjustedBase + servicesTotal;
  return {
    areaSqFt, ratePerSqFt, baseCost, finishMultiplier,
    finishAdjustment: adjustedBase - baseCost, adjustedBase,
    serviceLines, servicesTotal, total,
    rangeLow: total * (1 - pricingConfig.rangeSpread),
    rangeHigh: total * (1 + pricingConfig.rangeSpread),
  };
}
export function compareFinishes(input: Omit<EstimateInput, "finish">) {
  return (["standard", "premium", "luxury"] as FinishLevel[]).map((finish) => ({
    finish, estimate: calculateEstimate({ ...input, finish }),
  }));
}
export const formatUSD = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
