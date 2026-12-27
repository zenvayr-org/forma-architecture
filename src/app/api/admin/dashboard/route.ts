import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
export async function GET(req: Request) {
  try {
    await requirePermission("analytics:read");
    const days = Number(new URL(req.url).searchParams.get("days") ?? 30);
    const since = days > 0 ? new Date(Date.now() - days * 86400000) : new Date(0);
    const [inquiries, newInquiries, activeQuotes, published, pipeline, recentInquiries, recentQuotes, byType, activity] =
      await Promise.all([
        prisma.inquiry.count({ where: { createdAt: { gte: since } } }),
        prisma.inquiry.count({ where: { status: "NEW", createdAt: { gte: since } } }),
        prisma.quotation.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] }, createdAt: { gte: since } } }),
        prisma.project.count({ where: { publicationStatus: "PUBLISHED", deletedAt: null } }),
        prisma.quotation.aggregate({ _sum: { totalCost: true }, where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] }, createdAt: { gte: since } } }),
        prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
        prisma.quotation.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { inquiry: { select: { fullName: true } } } }),
        prisma.inquiry.groupBy({ by: ["inquiryType"], _count: true, where: { createdAt: { gte: since } } }),
        prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { user: { select: { name: true } } } }),
      ]);
    const series: { date: string; count: number }[] = [];
    const span = Math.min(days || 30, 90);
    for (let i = span - 1; i >= 0; i--) {
      const day = new Date(Date.now() - i * 86400000);
      const start = new Date(day.getFullYear(), day.getMonth(), day.getDate());
      const end = new Date(start.getTime() + 86400000);
      series.push({ date: start.toISOString().slice(0, 10),
        count: await prisma.inquiry.count({ where: { createdAt: { gte: start, lt: end } } }) });
    }
    return ok({ inquiries, newInquiries, activeQuotes, publishedProjects: published,
      pipelineValue: Number(pipeline._sum.totalCost ?? 0),
      recentInquiries, recentQuotes, inquiriesByType: byType, activity, series });
  } catch (e) { return fail(e); }
}
