import { prisma } from "@/lib/prisma";
import { fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
const csvCell = (value: unknown) => {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // formula-injection protection
  return `"${s.replace(/"/g, '""')}"`;
};
export async function GET() {
  try {
    await requirePermission("customers:read");
    const rows = await prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5000 });
    const header = ["Reference", "Name", "Email", "Phone", "Type", "Location", "Status", "Source", "Created"];
    const lines = [header.join(","), ...rows.map((r) => [
      r.referenceNumber, r.fullName, r.email, r.phone, r.inquiryType, r.projectLocation,
      r.status, r.source, r.createdAt.toISOString(),
    ].map(csvCell).join(","))];
    return new Response(lines.join("\n"), {
      headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="forma-inquiries.csv"', "Cache-Control": "no-store" },
    });
  } catch (e) { return fail(e); }
}
