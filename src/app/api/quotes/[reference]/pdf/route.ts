import { prisma } from "@/lib/prisma";
import { fail, ApiError } from "@/lib/api-response";
import { auth } from "@/lib/auth";
import { buildQuotePdf, verifyQuotePdfToken } from "@/server/pdf/quote-pdf";
import { formatUSD } from "@/lib/pricing";
export async function GET(req: Request, { params }: { params: Promise<{ reference: string }> }) {
  try {
    const { reference } = await params;
    const token = new URL(req.url).searchParams.get("token") ?? "";
    const session = await auth();
    if (!session?.user && !verifyQuotePdfToken(reference, token)) {
      throw new ApiError("UNAUTHORIZED", "A valid download token or admin session is required", 401);
    }
    const quote = await prisma.quotation.findUnique({
      where: { referenceNumber: reference },
      include: { inquiry: true, items: true, referenceProject: true },
    });
    if (!quote) throw new ApiError("NOT_FOUND", "Quotation not found", 404);
    const pdf = buildQuotePdf([
      "Forma Architecture", "", "## Preliminary estimate",
      `Reference: ${quote.referenceNumber}`,
      `Date: ${quote.createdAt.toISOString().slice(0, 10)}`, "",
      "## Customer", `Name: ${quote.inquiry.fullName}`, `Email: ${quote.inquiry.email}`, "",
      "## Project", `Type: ${quote.projectType}`, `Location: ${quote.city}, ${quote.country}`,
      `Area: ${Number(quote.normalizedAreaSqFt).toLocaleString()} sq ft`,
      `Style: ${quote.architecturalStyle}`, `Finish: ${quote.finishingQuality}`,
      quote.referenceProject ? `Reference project: ${quote.referenceProject.title}` : "",
      `Requirements: ${quote.requirements || "-"}`, "",
      "## Selected services", ...quote.items.map((i) => `- ${i.description}: ${formatUSD(Number(i.totalPrice))}`), "",
      "## Cost breakdown (illustrative USD)",
      `Base cost: ${formatUSD(Number(quote.baseCost))}`,
      `Finishing adjustment: ${formatUSD(Number(quote.finishingAdjustment))}`,
      `Additional services: ${formatUSD(Number(quote.additionalServicesCost))}`,
      `Estimated total: ${formatUSD(Number(quote.totalCost) + Number(quote.adjustment))}`,
      `Preliminary range: ${formatUSD(Number(quote.estimatedMinimum))} - ${formatUSD(Number(quote.estimatedMaximum))}`, "",
      "## Disclaimer", "Preliminary illustrative estimate from a concept",
      "demonstration website by ZENVAYR. Not verified market pricing.",
    ]);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="forma-estimate-${reference}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) { return fail(e); }
}
