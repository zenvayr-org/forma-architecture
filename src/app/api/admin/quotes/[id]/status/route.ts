import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { queueEmail } from "@/server/email/outbox";
const schema = z.object({
  status: z.enum(["DRAFT", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"]),
  notifyCustomer: z.boolean().default(false),
});
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("quotes:manage");
    const { id } = await params;
    const body = schema.parse(await req.json());
    const quote = await prisma.quotation.update({
      where: { id }, data: { status: body.status, revision: { increment: 1 } },
      include: { inquiry: true },
    });
    await prisma.activityLog.create({ data: { userId: user.id, action: "QUOTE_STATUS_CHANGED", entityType: "Quotation", entityId: id, sanitizedMetadata: { status: body.status } } });
    if (body.notifyCustomer) {
      await queueEmail(`QUOTE_STATUS_${body.status}_R${quote.revision}`, quote.inquiry.email, "quote-status",
        { name: quote.inquiry.fullName, reference: quote.referenceNumber, status: body.status }, quote.id);
    }
    return ok(quote, "Quotation status updated");
  } catch (e) { return fail(e); }
}
