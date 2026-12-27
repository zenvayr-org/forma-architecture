import type { Metadata } from "next";
import { Suspense } from "react";
import QuoteFlow from "@/components/quote/QuoteFlow";
import { getProjects, getServices } from "@/services/content";
export const metadata: Metadata = {
  title: "Get a quote",
  description: "Smart quotation calculator — a preliminary estimate for your architecture, interior or construction project in minutes.",
};
export default async function QuotePage() {
  const [projects, services] = await Promise.all([getProjects(), getServices()]);
  return (
    <Suspense fallback={<section className="shell py-48 text-muted">Loading quotation…</section>}>
      <QuoteFlow projects={projects} services={services} />
    </Suspense>
  );
}
