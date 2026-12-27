import "server-only";
import { prisma } from "@/lib/prisma";
export async function queueEmail(eventType: string, recipient: string, template: string,
  payload: Record<string, unknown>, relatedEntityId?: string) {
  const idempotencyKey = `${eventType}:${relatedEntityId ?? recipient}:${recipient}`;
  return prisma.emailOutbox.upsert({
    where: { idempotencyKey }, update: {},
    create: { eventType, recipient, template, payload: payload as never, relatedEntityId, idempotencyKey },
  });
}
function render(template: string, payload: Record<string, unknown>) {
  const name = String(payload.name ?? "there");
  const reference = String(payload.reference ?? "");
  const range = payload.range ? `<p>Estimated range: <strong>${payload.range}</strong> (preliminary, illustrative).</p>` : "";
  const subjects: Record<string, string> = {
    "contact-confirmation": `We received your inquiry ${reference} — Forma Architecture`,
    "inquiry-notification": `New inquiry ${reference} — Forma Architecture`,
    "quote-confirmation": `Your preliminary estimate ${reference} — Forma Architecture`,
    "quote-notification": `New quotation ${reference} — Forma Architecture`,
    "quote-status": `Update on your quotation ${reference} — Forma Architecture`,
  };
  return {
    subject: subjects[template] ?? `Forma Architecture ${reference}`,
    html: `<div style="font-family:Georgia,serif;color:#141414;max-width:560px;margin:auto;padding:32px">
      <p style="font-size:28px;margin:0">Forma</p>
      <p>Hello ${name},</p>
      <p>Reference: <strong>${reference}</strong></p>${range}
      <p style="color:#656565">Concept demonstration website by ZENVAYR. Pricing is illustrative, not verified market pricing.</p>
      <p><a href="${process.env.NEXT_PUBLIC_SITE_URL ?? ""}" style="background:#FF8A00;color:#141414;padding:12px 22px;border-radius:999px;text-decoration:none;font-family:Arial">Visit Forma</a></p>
    </div>`,
  };
}
export async function processOutbox(limit = 20) {
  const pending = await prisma.emailOutbox.findMany({
    where: { status: "PENDING", attempts: { lt: 5 } }, orderBy: { createdAt: "asc" }, take: limit,
  });
  const results: { id: string; status: string }[] = [];
  for (const email of pending) {
    if (!process.env.RESEND_API_KEY || process.env.APP_MODE !== "business") {
      // Development mode: stay queued, never claim delivery.
      results.push({ id: email.id, status: "QUEUED_PORTFOLIO_MODE" });
      continue;
    }
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { subject, html } = render(email.template, email.payload as Record<string, unknown>);
      const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM ?? "Forma Architecture <onboarding@resend.dev>",
        to: email.recipient, subject, html,
      }, { idempotencyKey: email.idempotencyKey });
      if (error) throw new Error(error.message);
      await prisma.emailOutbox.update({
        where: { id: email.id },
        data: { status: "SENT", sentAt: new Date(), providerMessageId: data?.id, attempts: { increment: 1 } },
      });
      results.push({ id: email.id, status: "SENT" });
    } catch (e) {
      await prisma.emailOutbox.update({
        where: { id: email.id },
        data: { attempts: { increment: 1 }, lastError: e instanceof Error ? e.message : "unknown",
          status: email.attempts + 1 >= 5 ? "FAILED" : "PENDING",
          nextAttemptAt: new Date(Date.now() + Math.min(3600, 60 * 2 ** email.attempts) * 1000) },
      });
      results.push({ id: email.id, status: "RETRY" });
    }
  }
  return results;
}
