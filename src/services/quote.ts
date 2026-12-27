import type { Estimate } from "@/lib/pricing";
// Mock quotation service. Phase 2: GET /api/pricing, POST /api/quotes,
// POST /api/uploads (Neon + Prisma, server-side recalculation).
export type QuoteSubmission = {
  projectType: string; referenceProject?: string; style: string; finish: string;
  estimate: Estimate; contact: { name: string; email: string; phone: string };
};
export async function submitQuote(submission: QuoteSubmission): Promise<{ reference: string }> {
  void submission;
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return { reference: `FRM-Q-${Math.random().toString(36).slice(2, 8).toUpperCase()}` };
}
