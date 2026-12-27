import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("customers:read");
    const { id } = await params;
    const inquiry = await prisma.inquiry.findUnique({
      where: { id },
      include: { quotations: true, notes: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" } } },
    });
    if (!inquiry) throw new ApiError("NOT_FOUND", "Inquiry not found", 404);
    return ok(inquiry);
  } catch (e) { return fail(e); }
}
const patchSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "CONSULTATION_SCHEDULED", "PROPOSAL_SENT", "WON", "LOST"]).optional(),
  assignedToId: z.string().uuid().nullable().optional(),
});
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("customers:read");
    const { id } = await params;
    const body = patchSchema.parse(await req.json());
    const inquiry = await prisma.inquiry.update({ where: { id }, data: { status: body.status, assignedTo: body.assignedToId === undefined ? undefined : body.assignedToId ? { connect: { id: body.assignedToId } } : { disconnect: true } } });
    await prisma.activityLog.create({ data: { userId: user.id, action: "INQUIRY_UPDATED", entityType: "Inquiry", entityId: id, sanitizedMetadata: { status: inquiry.status } } });
    return ok(inquiry, "Inquiry updated");
  } catch (e) { return fail(e); }
}
