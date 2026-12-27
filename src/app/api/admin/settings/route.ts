import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
const schema = z.object({
  companyName: z.string().min(2).optional(), companyEmail: z.string().email().optional(),
  companyPhone: z.string().optional(), companyAddress: z.string().optional(),
  businessHours: z.string().optional(), defaultCurrency: z.string().length(3).optional(),
  socialLinks: z.record(z.string(), z.string()).optional(),
  notificationPreferences: z.record(z.string(), z.boolean()).optional(),
});
export async function GET() {
  try {
    await requirePermission("settings:manage");
    return ok(await prisma.siteSettings.findUnique({ where: { id: "default" } }));
  } catch (e) { return fail(e); }
}
export async function PATCH(req: Request) {
  try {
    const user = await requirePermission("settings:manage");
    const body = schema.parse(await req.json());
    const settings = await prisma.siteSettings.upsert({
      where: { id: "default" }, update: body, create: { id: "default", ...body },
    });
    await prisma.activityLog.create({ data: { userId: user.id, action: "SETTINGS_UPDATED", entityType: "SiteSettings", entityId: "default" } });
    return ok(settings, "Settings saved");
  } catch (e) { return fail(e); }
}
