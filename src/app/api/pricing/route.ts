import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
export async function GET() {
  try {
    const [rules, services] = await Promise.all([
      prisma.pricingRule.findMany({ where: { isActive: true }, orderBy: { projectType: "asc" } }),
      prisma.additionalServicePricing.findMany({ where: { isActive: true } }),
    ]);
    return ok({
      currency: "USD", disclaimer: "Illustrative demonstration pricing, not verified market rates.",
      rules: rules.map((r) => ({ ...r, baseRate: Number(r.baseRate),
        standardMultiplier: Number(r.standardMultiplier), premiumMultiplier: Number(r.premiumMultiplier),
        luxuryMultiplier: Number(r.luxuryMultiplier), estimateRangePercentage: Number(r.estimateRangePercentage) })),
      additionalServices: services.map((s) => ({ ...s, price: Number(s.price) })),
    });
  } catch (e) { return fail(e); }
}
