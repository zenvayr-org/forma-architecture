import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { serviceSchema, slugify } from "@/server/validators/content";
export async function GET() {
  try {
    await requirePermission("services:manage");
    return ok(await prisma.service.findMany({ orderBy: { sortOrder: "asc" } }));
  } catch (e) { return fail(e); }
}
export async function POST(req: Request) {
  try {
    const user = await requirePermission("services:manage");
    const body = serviceSchema.parse(await req.json());
    const service = await prisma.service.create({ data: { ...body, slug: body.slug ?? slugify(body.title) } });
    await prisma.activityLog.create({ data: { userId: user.id, action: "SERVICE_CREATED", entityType: "Service", entityId: service.id } });
    return ok(service, "Service created", 201);
  } catch (e) { return fail(e); }
}
