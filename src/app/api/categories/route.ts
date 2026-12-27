import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
export async function GET() {
  try {
    return ok(await prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }));
  } catch (e) { return fail(e); }
}
