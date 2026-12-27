import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
export async function GET() {
  try {
    await requirePermission("pricing:manage");
    const [rules, services] = await Promise.all([
      prisma.pricingRule.findMany({ orderBy: [{ projectType: "asc" }, { version: "desc" }] }),
      prisma.additionalServicePricing.findMany(),
    ]);
    return ok({ rules, services });
  } catch (e) { return fail(e); }
}
