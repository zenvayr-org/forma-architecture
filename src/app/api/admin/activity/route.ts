import { prisma } from "@/lib/prisma";
import { ok, fail, pagination } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
export async function GET(req: Request) {
  try {
    await requirePermission("analytics:read");
    const { page, limit, skip } = pagination(new URL(req.url).searchParams);
    const [items, total] = await Promise.all([
      prisma.activityLog.findMany({ skip, take: limit, orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } } }),
      prisma.activityLog.count(),
    ]);
    return ok({ items, page, limit, total });
  } catch (e) { return fail(e); }
}
