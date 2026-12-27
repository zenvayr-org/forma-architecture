import { prisma } from "@/lib/prisma";
import { ok, fail, pagination } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { projectSchema, slugify } from "@/server/validators/content";
import { projectInclude } from "@/server/services/content";
export async function GET(req: Request) {
  try {
    await requirePermission("projects:manage");
    const { searchParams } = new URL(req.url);
    const { page, limit, skip } = pagination(searchParams);
    const q = searchParams.get("q") ?? "";
    const status = searchParams.get("status");
    const where = {
      deletedAt: null,
      ...(status ? { publicationStatus: status as never } : {}),
      ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.project.findMany({ where, include: projectInclude, skip, take: limit, orderBy: { updatedAt: "desc" } }),
      prisma.project.count({ where }),
    ]);
    return ok({ items, page, limit, total });
  } catch (e) { return fail(e); }
}
export async function POST(req: Request) {
  try {
    const user = await requirePermission("projects:manage");
    const body = projectSchema.parse(await req.json());
    const { updatedAt, ...data } = body; void updatedAt;
    const project = await prisma.project.create({
      data: { ...data, slug: body.slug ?? slugify(body.title), createdById: user.id,
        publishedAt: body.publicationStatus === "PUBLISHED" ? new Date() : null },
      include: projectInclude,
    });
    await prisma.activityLog.create({ data: { userId: user.id, action: "PROJECT_CREATED", entityType: "Project", entityId: project.id } });
    return ok(project, "Project created", 201);
  } catch (e) { return fail(e); }
}
