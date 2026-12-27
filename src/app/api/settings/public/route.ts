import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
export async function GET() {
  try {
    const s = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (!s) return ok(null);
    return ok({
      companyName: s.companyName, companyEmail: s.companyEmail, companyPhone: s.companyPhone,
      companyAddress: s.companyAddress, businessHours: s.businessHours,
      socialLinks: s.socialLinks, defaultCurrency: s.defaultCurrency,
    });
  } catch (e) { return fail(e); }
}
