import { projects } from "@/data/projects";
import { services } from "@/data/services";
// Mock data-access layer. Phase 2 replaces these bodies with Neon/Prisma calls.
export async function getProjects() { return projects; }
export async function getFeaturedProjects() { return projects.filter((p) => p.featured); }
export async function getServices() { return services; }
export async function getProjectBySlug(slug: string) {
  return projects.find((p) => p.slug === slug && p.publicationStatus === "published");
}
export async function getRelatedProjects(project: (typeof projects)[number]) {
  const bySlug = project.relatedProjects
    .map((s) => projects.find((p) => p.slug === s))
    .filter((p): p is (typeof projects)[number] => Boolean(p));
  const sameCategory = projects.filter(
    (p) => p.slug !== project.slug && p.category === project.category && !bySlug.includes(p),
  );
  return [...bySlug, ...sameCategory].slice(0, 3);
}
export async function getServiceBySlug(slug: string) {
  return services.find((s) => s.slug === slug);
}
