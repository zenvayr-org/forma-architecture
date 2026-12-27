import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { getPublishedProject } from "@/server/services/content";
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const project = await getPublishedProject(slug);
    if (!project) throw new ApiError("NOT_FOUND", "Project not found", 404);
    const related = await prisma.project.findMany({
      where: { slug: { in: project.relatedProjects }, publicationStatus: "PUBLISHED", deletedAt: null },
      select: { slug: true, title: true },
    });
    return ok({ ...project, related });
  } catch (e) { return fail(e); }
}
