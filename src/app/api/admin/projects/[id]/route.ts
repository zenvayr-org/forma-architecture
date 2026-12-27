import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { projectSchema } from "@/server/validators/content";
import { projectInclude } from "@/server/services/content";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("projects:manage");
    const { id } = await params;
    const project = await prisma.project.findUnique({ where: { id }, include: projectInclude });
    if (!project) throw new ApiError("NOT_FOUND", "Project not found", 404);
    return ok(project);
  } catch (e) { return fail(e); }
}
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("projects:manage");
    const { id } = await params;
    const body = projectSchema.partial().parse(await req.json());
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) throw new ApiError("NOT_FOUND", "Project not found", 404);
    if (body.updatedAt && new Date(body.updatedAt).getTime() !== existing.updatedAt.getTime()) {
      throw new ApiError("STALE_UPDATE", "This project was changed by someone else. Reload and try again.", 409);
    }
    const { updatedAt, ...data } = body; void updatedAt;
    const project = await prisma.project.update({
      where: { id },
      data: { ...data, publishedAt: data.publicationStatus === "PUBLISHED" && !existing.publishedAt ? new Date() : existing.publishedAt },
      include: projectInclude,
    });
    await prisma.activityLog.create({ data: { userId: user.id, action: "PROJECT_UPDATED", entityType: "Project", entityId: id } });
    return ok(project, "Project updated");
  } catch (e) { return fail(e); }
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("projects:manage");
    const { id } = await params;
    await prisma.project.update({ where: { id }, data: { deletedAt: new Date(), publicationStatus: "ARCHIVED" } });
    await prisma.activityLog.create({ data: { userId: user.id, action: "PROJECT_DELETED", entityType: "Project", entityId: id } });
    return ok({ deleted: true }, "Project archived (soft delete)");
  } catch (e) { return fail(e); }
}
