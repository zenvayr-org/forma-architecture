import { prisma } from "@/lib/prisma";
import { ok, fail, pagination } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
export async function GET(req: Request) {
  try {
    await requirePermission("quotes:manage");
    const { searchParams } = new URL(req.url);
    const { page, limit, skip } = pagination(searchParams);
    const status = searchParams.get("status");
    const where = status ? { status: status as never } : {};
    const [items, total] = await Promise.all([
      prisma.quotation.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" },
        include: { inquiry: { select: { fullName: true, email: true } }, items: true } }),
      prisma.quotation.count({ where }),
    ]);
    return ok({ items, page, limit, total });
  } catch (e) { return fail(e); }
}
