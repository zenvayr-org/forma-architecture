import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { checkRateLimit } from "@/server/authorization/rate-limit";
import { nextReference } from "@/server/pricing/engine";
import { queueEmail } from "@/server/email/outbox";
const schema = z.object({
  name: z.string().min(2).max(120), email: z.string().email(),
  phone: z.string().max(40).optional(), inquiryType: z.string().min(2).max(80),
  location: z.string().max(160).optional(), message: z.string().min(10).max(4000),
  preferredContactMethod: z.string().max(40).optional(),
  consent: z.literal(true), website: z.string().max(0).optional(),
  idempotencyKey: z.string().min(8).max(120).optional(),
});
export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const limit = await checkRateLimit(`contact:${ip}`, 5, 3600);
    if (!limit.allowed) throw new ApiError("RATE_LIMITED", "Too many submissions. Please try again later.", 429);
    const body = schema.parse(await req.json());
    if (body.idempotencyKey) {
      const existing = await prisma.submissionIdempotency.findUnique({ where: { key: body.idempotencyKey } });
      if (existing?.responseJson) return ok(existing.responseJson, "Inquiry already received");
    }
    const reference = await nextReference("FRM-INQ");
    const inquiry = await prisma.inquiry.create({
      data: {
        referenceNumber: reference, fullName: body.name.trim(), email: body.email.toLowerCase(),
        phone: body.phone, inquiryType: body.inquiryType, projectLocation: body.location,
        message: body.message, preferredContactMethod: body.preferredContactMethod,
        source: "CONTACT_FORM", status: "NEW", consentAt: new Date(),
      },
    });
    await queueEmail("CONTACT_CONFIRMATION", inquiry.email, "contact-confirmation",
      { name: inquiry.fullName, reference }, inquiry.id);
    if (process.env.ADMIN_NOTIFICATION_EMAIL) {
      await queueEmail("INQUIRY_NOTIFICATION", process.env.ADMIN_NOTIFICATION_EMAIL, "inquiry-notification",
        { name: "Admin", reference, inquiryType: body.inquiryType }, inquiry.id);
    }
    const response = { reference, status: inquiry.status };
    if (body.idempotencyKey) {
      await prisma.submissionIdempotency.create({
        data: { key: body.idempotencyKey, kind: "contact", entityId: inquiry.id, responseJson: response },
      }).catch(() => undefined);
    }
    return ok(response, "Inquiry received", 201);
  } catch (e) { return fail(e); }
}
