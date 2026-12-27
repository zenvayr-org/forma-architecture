import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { serviceSchema } from "@/server/validators/content";
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("services:manage");
    const { id } = await params;
    const body = serviceSchema.partial().parse(await req.json());
    const service = await prisma.service.update({ where: { id }, data: body });
    await prisma.activityLog.create({ data: { userId: user.id, action: "SERVICE_UPDATED", entityType: "Service", entityId: id } });
    return ok(service, "Service updated");
  } catch (e) { return fail(e); }
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("services:manage");
    const { id } = await params;
    // Deactivate instead of hard delete to preserve quotation history.
    const service = await prisma.service.update({ where: { id }, data: { isActive: false } });
    await prisma.activityLog.create({ data: { userId: user.id, action: "SERVICE_DEACTIVATED", entityType: "Service", entityId: id } });
    return ok(service, "Service deactivated");
  } catch (e) { return fail(e); }
}
