import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("projects:manage");
    const { id } = await params;
    const existing = await prisma.project.findUnique({ where: { id }, include: { images: true } });
    if (!existing) throw new ApiError("NOT_FOUND", "Project not found", 404);
    
    const project = await prisma.project.update({ where: { id }, data: { deletedAt: null, publicationStatus: "DRAFT" } });
    await prisma.activityLog.create({ data: { userId: user.id, action: "PROJECT_RESTORE", entityType: "Project", entityId: id } });
    return ok(project, "Project restored");
  } catch (e) { return fail(e); }
}
