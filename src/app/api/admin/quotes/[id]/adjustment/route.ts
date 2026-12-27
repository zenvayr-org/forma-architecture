import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
const schema = z.object({ adjustment: z.number().min(-10000000).max(10000000), note: z.string().max(500).optional() });
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("quotes:manage");
    const { id } = await params;
    const body = schema.parse(await req.json());
    const quote = await prisma.quotation.update({
      where: { id },
      data: { adjustment: body.adjustment, internalNotes: body.note ?? undefined, revision: { increment: 1 } },
    });
    await prisma.activityLog.create({ data: { userId: user.id, action: "QUOTE_ADJUSTED", entityType: "Quotation", entityId: id } });
    return ok({ ...quote, finalTotal: Number(quote.totalCost) + Number(quote.adjustment) }, "Adjustment saved");
  } catch (e) { return fail(e); }
}
