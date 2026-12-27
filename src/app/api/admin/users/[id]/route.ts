import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requireRole } from "@/server/authorization/guards";
const patchSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]).optional(),
});
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireRole("SUPER_ADMIN");
    const { id } = await params;
    const body = patchSchema.parse(await req.json());
    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) throw new ApiError("NOT_FOUND", "User not found", 404);
    if (body.role && body.role !== "SUPER_ADMIN" && target.role === "SUPER_ADMIN") {
      const supers = await prisma.user.count({ where: { role: "SUPER_ADMIN", isActive: true } });
      if (supers <= 1) throw new ApiError("LAST_SUPER_ADMIN", "Cannot demote the final active SUPER_ADMIN", 409);
    }
    const user = await prisma.user.update({
      where: { id }, data: body,
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    await prisma.activityLog.create({ data: { userId: actor.id, action: "USER_UPDATED", entityType: "User", entityId: id, sanitizedMetadata: { role: user.role } } });
    return ok(user, "User updated");
  } catch (e) { return fail(e); }
}
