import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string; imageId: string }> }) {
  try {
    await requirePermission("projects:manage");
    const { id, imageId } = await params;
    const image = await prisma.projectImage.findFirst({ where: { id: imageId, projectId: id } });
    if (!image) throw new ApiError("NOT_FOUND", "Image not found on this project", 404);
    await prisma.projectImage.delete({ where: { id: imageId } });
    return ok({ deleted: true }, "Image removed from project (asset retained if referenced elsewhere)");
  } catch (e) { return fail(e); }
}
