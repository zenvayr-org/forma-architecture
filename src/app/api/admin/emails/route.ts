import { prisma } from "@/lib/prisma";
import { ok, fail, pagination } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { processOutbox } from "@/server/email/outbox";
export async function GET(req: Request) {
  try {
    await requirePermission("analytics:read");
    const { page, limit, skip } = pagination(new URL(req.url).searchParams);
    const [items, total] = await Promise.all([
      prisma.emailOutbox.findMany({ skip, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.emailOutbox.count(),
    ]);
    return ok({ items, page, limit, total, providerConfigured: !!process.env.RESEND_API_KEY });
  } catch (e) { return fail(e); }
}
export async function POST() {
  try {
    await requirePermission("analytics:read");
    return ok(await processOutbox(), "Outbox processed");
  } catch (e) { return fail(e); }
}
