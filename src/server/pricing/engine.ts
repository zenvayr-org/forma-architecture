import "server-only";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api-response";
export const TYPE_TO_DB = {
  residential: "RESIDENTIAL", commercial: "COMMERCIAL", hospitality: "HOSPITALITY",
  interior: "INTERIOR", renovation: "RENOVATION", landscape: "LANDSCAPE",
} as const;
export const FINISH_TO_DB = { standard: "STANDARD", premium: "PREMIUM", luxury: "LUXURY" } as const;
export type EstimateRequest = {
  projectType: keyof typeof TYPE_TO_DB; area: number; unit: "sqft" | "sqm";
  finish: keyof typeof FINISH_TO_DB; additionalServices: string[];
};
const round2 = (n: number) => Math.round(n * 100) / 100;
export async function calculateServerEstimate(input: EstimateRequest) {
  const dbType = TYPE_TO_DB[input.projectType];
  const rule = await prisma.pricingRule.findFirst({
    where: { projectType: dbType, isActive: true }, orderBy: { version: "desc" },
  });
  if (!rule) throw new ApiError("PRICING_UNAVAILABLE", "Pricing is not configured for this project type", 503);
  const services = await prisma.additionalServicePricing.findMany({ where: { isActive: true } });
  const known = new Map(services.map((s) => [s.key, s]));
  for (const id of input.additionalServices) {
    if (!known.has(id)) throw new ApiError("VALIDATION_ERROR", `Unknown additional service: ${id}`, 422);
  }
  const areaSqFt = input.unit === "sqm" ? input.area * 10.7639104167 : input.area;
  const rate = Number(rule.baseRate);
  const multiplier = Number(
    input.finish === "standard" ? rule.standardMultiplier
    : input.finish === "premium" ? rule.premiumMultiplier : rule.luxuryMultiplier,
  );
  const baseCost = areaSqFt * rate;
  const adjustedBase = baseCost * multiplier;
  const selected = new Set(input.additionalServices);
  const lines = services
    .filter((s) => selected.has(s.key) || s.includedForTypes.includes(dbType))
    .map((s) => {
      const included = s.includedForTypes.includes(dbType);
      const amount = included ? 0
        : s.pricingType === "FLAT" ? Number(s.price)
        : s.pricingType === "PER_SQFT" ? Number(s.price) * areaSqFt
        : (adjustedBase * Number(s.price)) / 100;
      return { id: s.key, label: s.label, amount: round2(amount), included };
    });
  const servicesTotal = lines.reduce((sum, l) => sum + l.amount, 0);
  const total = adjustedBase + servicesTotal;
  const spread = Number(rule.estimateRangePercentage) / 100;
  return {
    areaSqFt: round2(areaSqFt), ratePerSqFt: rate,
    baseCost: round2(baseCost), finishMultiplier: multiplier,
    finishingAdjustment: round2(adjustedBase - baseCost),
    adjustedBase: round2(adjustedBase), serviceLines: lines,
    servicesTotal: round2(servicesTotal), total: round2(total),
    rangeLow: round2(total * (1 - spread)), rangeHigh: round2(total * (1 + spread)),
    currency: rule.currency, pricingVersion: rule.version,
    snapshot: {
      rule: { projectType: dbType, baseRate: rate, multiplier, rangePercentage: Number(rule.estimateRangePercentage), version: rule.version },
      lines, capturedAt: new Date().toISOString(),
      note: "Illustrative demonstration pricing, not verified market rates.",
    },
  };
}
export async function nextReference(prefix: "FRM-INQ" | "FRM-QT") {
  const year = new Date().getFullYear();
  const id = `${prefix}-${year}`;
  const counter = await prisma.referenceCounter.upsert({
    where: { id }, update: { value: { increment: 1 } }, create: { id, value: 1 },
  });
  return `${prefix}-${year}-${String(counter.value).padStart(6, "0")}`;
}
