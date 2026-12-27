export type ContactInquiry = {
  name: string; email: string; phone?: string; inquiryType: string;
  location?: string; message: string; consent: boolean;
};
// Frontend demonstration only: simulated submission.
// Phase 2 replaces this with POST /api/contact (Neon + Resend).
export async function submitContactInquiry(
  inquiry: ContactInquiry,
): Promise<{ ok: true; reference: string }> {
  await new Promise((resolve) => setTimeout(resolve, 1400));
  if (inquiry.email.toLowerCase().includes("fail")) {
    throw new Error("Simulated delivery failure");
  }
  return { ok: true, reference: `FRM-${Math.random().toString(36).slice(2, 8).toUpperCase()}` };
}
