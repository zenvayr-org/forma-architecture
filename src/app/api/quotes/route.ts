import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { checkRateLimit } from "@/server/authorization/rate-limit";
import { quoteSchema } from "@/server/validators/quote";
import { calculateServerEstimate, nextReference, TYPE_TO_DB, FINISH_TO_DB } from "@/server/pricing/engine";
import { queueEmail } from "@/server/email/outbox";
import { formatUSD } from "@/lib/pricing";
export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const limit = await checkRateLimit(`quote:${ip}`, 10, 3600);
    if (!limit.allowed) throw new ApiError("RATE_LIMITED", "Too many submissions. Please try again later.", 429);
    const body = quoteSchema.parse(await req.json());
    const existing = await prisma.submissionIdempotency.findUnique({ where: { key: body.idempotencyKey } });
    if (existing?.responseJson) return ok(existing.responseJson, "Quotation already received");
    const estimate = await calculateServerEstimate(body);
    const referenceProject = body.referenceProjectSlug
      ? await prisma.project.findFirst({ where: { slug: body.referenceProjectSlug, publicationStatus: "PUBLISHED", deletedAt: null } })
      : null;
    const inquiryReference = await nextReference("FRM-INQ");
    const quoteReference = await nextReference("FRM-QT");
    const result = await prisma.$transaction(async (tx) => {
      const inquiry = await tx.inquiry.create({
        data: {
          referenceNumber: inquiryReference, fullName: body.name.trim(),
          email: body.email.toLowerCase(), phone: body.phone,
          inquiryType: body.projectType, projectLocation: `${body.city}, ${body.country}`,
          message: body.requirements, budget: body.budgetFlexible ? "Flexible" : body.budget ? formatUSD(body.budget) : null,
          source: "QUOTATION_FORM", status: "NEW", consentAt: new Date(),
        },
      });
      const quote = await tx.quotation.create({
        data: {
          referenceNumber: quoteReference, inquiryId: inquiry.id,
          referenceProjectId: referenceProject?.id,
          projectType: TYPE_TO_DB[body.projectType], country: body.country, city: body.city,
          area: body.area, areaUnit: body.unit, normalizedAreaSqFt: estimate.areaSqFt,
          floors: body.floors, bedrooms: body.bedrooms, bathrooms: body.bathrooms,
          architecturalStyle: body.style, finishingQuality: FINISH_TO_DB[body.finish],
          budget: body.budget, budgetFlexible: body.budgetFlexible,
          completionTimeline: body.timeline, currency: estimate.currency,
          baseCost: estimate.baseCost, finishingAdjustment: estimate.finishingAdjustment,
          additionalServicesCost: estimate.servicesTotal, totalCost: estimate.total,
          estimatedMinimum: estimate.rangeLow, estimatedMaximum: estimate.rangeHigh,
          pricingSnapshot: estimate.snapshot as never, pricingVersion: estimate.pricingVersion,
          requirements: body.requirements, status: "SUBMITTED",
          items: { create: estimate.serviceLines.map((l) => ({
            description: l.included ? `${l.label} (included)` : l.label,
            quantity: 1, unitPrice: l.amount, totalPrice: l.amount,
          })) },
        },
      });
      return { inquiry, quote };
    });
    const range = `${formatUSD(estimate.rangeLow)} – ${formatUSD(estimate.rangeHigh)}`;
    await queueEmail("QUOTE_CONFIRMATION", body.email.toLowerCase(), "quote-confirmation",
      { name: body.name, reference: quoteReference, range }, result.quote.id);
    if (process.env.ADMIN_NOTIFICATION_EMAIL) {
      await queueEmail("QUOTE_NOTIFICATION", process.env.ADMIN_NOTIFICATION_EMAIL, "quote-notification",
        { name: "Admin", reference: quoteReference, range }, result.quote.id);
    }
    const response = {
      reference: quoteReference, inquiryReference,
      total: estimate.total, rangeLow: estimate.rangeLow, rangeHigh: estimate.rangeHigh,
      currency: estimate.currency,
    };
    await prisma.submissionIdempotency.create({
      data: { key: body.idempotencyKey, kind: "quote", entityId: result.quote.id, responseJson: response },
    }).catch(() => undefined);
    return ok(response, "Quotation received", 201);
  } catch (e) { return fail(e); }
}
