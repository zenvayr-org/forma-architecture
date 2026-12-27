import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { processOutbox } from "@/server/email/outbox";
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission("analytics:read");
    const { id } = await params;
    await prisma.emailOutbox.update({ where: { id }, data: { status: "PENDING", attempts: 0, lastError: null } });
    const results = await processOutbox();
    return ok(results.find((r) => r.id === id) ?? { id, status: "QUEUED" }, "Retry queued");
  } catch (e) { return fail(e); }
}
