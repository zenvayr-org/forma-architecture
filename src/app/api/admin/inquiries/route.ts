import { prisma } from "@/lib/prisma";
import { ok, fail, pagination } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
export async function GET(req: Request) {
  try {
    await requirePermission("customers:read");
    const { searchParams } = new URL(req.url);
    const { page, limit, skip } = pagination(searchParams);
    const q = searchParams.get("q") ?? "";
    const status = searchParams.get("status");
    const where = {
      ...(status ? { status: status as never } : {}),
      ...(q ? { OR: [
        { fullName: { contains: q, mode: "insensitive" as const } },
        { email: { contains: q, mode: "insensitive" as const } },
        { referenceNumber: { contains: q, mode: "insensitive" as const } },
      ] } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.inquiry.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" },
        include: { quotations: { select: { id: true, referenceNumber: true } } } }),
      prisma.inquiry.count({ where }),
    ]);
    return ok({ items, page, limit, total });
  } catch (e) { return fail(e); }
}
