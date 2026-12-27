import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
const schema = z.object({
  baseRate: z.number().positive().max(10000).optional(),
  standardMultiplier: z.number().positive().max(5).optional(),
  premiumMultiplier: z.number().positive().max(5).optional(),
  luxuryMultiplier: z.number().positive().max(5).optional(),
  estimateRangePercentage: z.number().min(0).max(50).optional(),
});
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("pricing:manage");
    const { id } = await params;
    const body = schema.parse(await req.json());
    const current = await prisma.pricingRule.findUnique({ where: { id } });
    if (!current) throw new ApiError("NOT_FOUND", "Pricing rule not found", 404);
    // Versioned update: deactivate old, create new version. Saved quotes keep snapshots.
    const [, created] = await prisma.$transaction([
      prisma.pricingRule.update({ where: { id }, data: { isActive: false } }),
      prisma.pricingRule.create({
        data: {
          projectType: current.projectType, currency: current.currency, isActive: true,
          version: current.version + 1,
          baseRate: body.baseRate ?? current.baseRate,
          standardMultiplier: body.standardMultiplier ?? current.standardMultiplier,
          premiumMultiplier: body.premiumMultiplier ?? current.premiumMultiplier,
          luxuryMultiplier: body.luxuryMultiplier ?? current.luxuryMultiplier,
          estimateRangePercentage: body.estimateRangePercentage ?? current.estimateRangePercentage,
        },
      }),
    ]);
    await prisma.activityLog.create({ data: { userId: user.id, action: "PRICING_UPDATED", entityType: "PricingRule", entityId: created.id } });
    return ok(created, "Pricing updated (new version)");
  } catch (e) { return fail(e); }
}
