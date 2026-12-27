import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
const schema = z.object({ imageIds: z.array(z.string().uuid()).min(1) });
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("projects:manage");
    const { id } = await params;
    const { imageIds } = schema.parse(await req.json());
    const owned = await prisma.projectImage.findMany({ where: { projectId: id }, select: { id: true } });
    const ownedIds = new Set(owned.map((i) => i.id));
    if (imageIds.some((imageId) => !ownedIds.has(imageId))) {
      throw new ApiError("VALIDATION_ERROR", "Every image must belong to this project", 422);
    }
    await prisma.$transaction(imageIds.map((imageId, index) =>
      prisma.projectImage.update({ where: { id: imageId }, data: { sortOrder: index } })));
    return ok({ reordered: imageIds.length }, "Image order saved");
  } catch (e) { return fail(e); }
}
