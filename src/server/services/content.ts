import "server-only";
import { prisma } from "@/lib/prisma";
import type { Project, Service } from "@/types";

export const projectInclude = {
  category: true,
  images: { include: { asset: true }, orderBy: { sortOrder: "asc" as const } },
  services: { include: { service: true } },
};
type DbProject = Awaited<ReturnType<typeof prisma.project.findFirst<{ include: typeof projectInclude }>>>;
export function mapProject(p: NonNullable<DbProject>): Project {
  const cover = p.images.find((i) => i.imageType === "COVER") ?? p.images[0];
  const before = p.images.find((i) => i.imageType === "BEFORE");
  const after = p.images.find((i) => i.imageType === "AFTER");
  return {
    id: p.id, slug: p.slug, title: p.title,
    category: p.category.name as Project["category"],
    location: p.location, country: p.country, year: p.year, area: p.area,
    duration: p.duration, architecturalStyle: p.architecturalStyle,
    materials: p.materials, description: p.description,
    designChallenge: p.designChallenge, designSolution: p.designSolution,
    coverImage: cover?.asset.secureUrl ?? "", image: cover?.asset.secureUrl ?? "",
    alt: cover?.altText || p.title,
    galleryImages: p.images.filter((i) => i.imageType === "GALLERY" || i.imageType === "COVER")
      .map((i) => ({ src: i.asset.secureUrl, alt: i.altText, caption: i.caption })),
    beforeImage: before?.asset.secureUrl, afterImage: after?.asset.secureUrl,
    featured: p.featured, services: p.services.map((s) => s.service.slug),
    relatedProjects: [],
    publicationStatus: p.publicationStatus === "PUBLISHED" ? "published" : "draft",
  };
}
export async function getPublishedProjects(): Promise<Project[]> {
  const rows = await prisma.project.findMany({
    where: { publicationStatus: "PUBLISHED", deletedAt: null },
    include: projectInclude, orderBy: [{ featured: "desc" }, { year: "desc" }],
  });
  const mapped = rows.map(mapProject);
  return mapped.map((p) => ({
    ...p,
    relatedProjects: mapped.filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 2).map((x) => x.slug),
  }));
}
export async function getPublishedProject(slug: string): Promise<Project | null> {
  const all = await getPublishedProjects();
  return all.find((p) => p.slug === slug) ?? null;
}
type DbService = Awaited<ReturnType<typeof prisma.service.findFirst>>;
export function mapService(s: NonNullable<DbService>, index = 0): Service {
  return {
    id: String(index + 1).padStart(2, "0"), slug: s.slug, title: s.title,
    description: s.description, longDescription: s.longDescription,
    benefits: s.benefits, included: s.included, deliverables: s.deliverables,
    process: (s.process as Service["process"]) ?? [],
    faqs: (s.faqs as Service["faqs"]) ?? [],
    relatedProjects: [], image: s.coverImage, alt: s.title,
  };
}
export async function getActiveServices(): Promise<Service[]> {
  const rows = await prisma.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  return rows.map(mapService);
}
