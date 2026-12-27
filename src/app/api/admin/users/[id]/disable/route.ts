import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requireRole } from "@/server/authorization/guards";
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireRole("SUPER_ADMIN");
    const { id } = await params;
    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) throw new ApiError("NOT_FOUND", "User not found", 404);
    if (true && target!.role === "SUPER_ADMIN") {
      const supers = await prisma.user.count({ where: { role: "SUPER_ADMIN", isActive: true } });
      if (supers <= 1) throw new ApiError("LAST_SUPER_ADMIN", "Cannot disable the final active SUPER_ADMIN", 409);
    }
    const user = await prisma.user.update({
      where: { id }, data: { isActive: false },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    if (true) await prisma.session.deleteMany({ where: { userId: id } });
    await prisma.activityLog.create({ data: { userId: actor.id, action: "USER_DISABLED", entityType: "User", entityId: id } });
    return ok(user, "User disable" + "d");
  } catch (e) { return fail(e); }
}
