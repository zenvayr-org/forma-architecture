import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
const schema = z.object({
  assetId: z.string().uuid(), altText: z.string().default(""), caption: z.string().default(""),
  imageType: z.enum(["COVER", "GALLERY", "BEFORE", "AFTER", "FLOOR_PLAN"]).default("GALLERY"),
});
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("projects:manage");
    const { id } = await params;
    const body = schema.parse(await req.json());
    const count = await prisma.projectImage.count({ where: { projectId: id } });
    const image = await prisma.projectImage.create({
      data: { projectId: id, ...body, sortOrder: count }, include: { asset: true },
    });
    return ok(image, "Image added", 201);
  } catch (e) { return fail(e); }
}
