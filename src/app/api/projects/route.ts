import { prisma } from "@/lib/prisma";
import { ok, fail, pagination } from "@/lib/api-response";
import { mapProject, projectInclude } from "@/server/services/content";
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const { page, limit, skip } = pagination(searchParams);
    const q = searchParams.get("q") ?? "";
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");
    const sort = searchParams.get("sort") ?? "newest";
    const where = {
      publicationStatus: "PUBLISHED" as const, deletedAt: null,
      ...(category ? { category: { slug: category } } : {}),
      ...(featured === "true" ? { featured: true } : {}),
      ...(q ? { OR: [
        { title: { contains: q, mode: "insensitive" as const } },
        { location: { contains: q, mode: "insensitive" as const } },
        { country: { contains: q, mode: "insensitive" as const } },
      ] } : {}),
    };
    const [rows, total] = await Promise.all([
      prisma.project.findMany({ where, include: projectInclude, skip, take: limit,
        orderBy: sort === "title" ? { title: "asc" } : sort === "oldest" ? { year: "asc" } : { year: "desc" } }),
      prisma.project.count({ where }),
    ]);
    return ok({ items: rows.map(mapProject), page, limit, total });
  } catch (e) { return fail(e); }
}
