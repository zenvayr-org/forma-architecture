import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
export async function GET() {
  try {
    await requirePermission("pricing:manage");
    return ok(await prisma.pricingRule.findMany({ orderBy: [{ projectType: "asc" }, { version: "desc" }] }));
  } catch (e) { return fail(e); }
}
