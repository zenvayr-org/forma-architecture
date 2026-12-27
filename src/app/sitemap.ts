import type { MetadataRoute } from "next";
import { getProjects, getServices } from "@/services/content";
import { siteUrl } from "@/lib/app-mode";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, services] = await Promise.all([getProjects(), getServices()]);
  const staticRoutes = ["", "/projects", "/services", "/studio", "/contact", "/quote", "/privacy", "/terms"];
  return [
    ...staticRoutes.map((r) => ({ url: `${siteUrl}${r}`, changeFrequency: "monthly" as const, priority: r === "" ? 1 : 0.8 })),
    ...projects.filter((p) => p.publicationStatus === "published")
      .map((p) => ({ url: `${siteUrl}/projects/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...services.map((s) => ({ url: `${siteUrl}/services/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
