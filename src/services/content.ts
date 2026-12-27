import "server-only";
import { projects as mockProjects } from "@/data/projects";
import { services as mockServices } from "@/data/services";
import { getPublishedProjects, getActiveServices } from "@/server/services/content";
import type { Project, Service } from "@/types";

// Database-backed content (Neon/Prisma). If the database is unreachable
// (e.g. local build without DATABASE_URL), fall back to the seeded concept
// data so the public site never breaks; admin/API routes never fall back.
export async function getProjects(): Promise<Project[]> {
  try {
    const rows = await getPublishedProjects();
    return rows.length ? rows : mockProjects;
  } catch { return mockProjects; }
}
export async function getFeaturedProjects() {
  return (await getProjects()).filter((p) => p.featured);
}
export async function getServices(): Promise<Service[]> {
  try {
    const rows = await getActiveServices();
    return rows.length ? rows : mockServices;
  } catch { return mockServices; }
}
export async function getProjectBySlug(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug && p.publicationStatus === "published");
}
export async function getRelatedProjects(project: Project) {
  const all = await getProjects();
  const bySlug = project.relatedProjects
    .map((s) => all.find((p) => p.slug === s))
    .filter((p): p is Project => Boolean(p));
  const sameCategory = all.filter(
    (p) => p.slug !== project.slug && p.category === project.category && !bySlug.includes(p),
  );
  return [...bySlug, ...sameCategory].slice(0, 3);
}
export async function getServiceBySlug(slug: string) {
  return (await getServices()).find((s) => s.slug === slug);
}
