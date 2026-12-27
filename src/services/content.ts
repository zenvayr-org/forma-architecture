import { projects } from "@/data/projects";
import { services } from "@/data/services";
// Mock data-access layer. Phase 2 replaces these bodies with Neon/Prisma calls.
export async function getProjects() { return projects; }
export async function getFeaturedProjects() { return projects.filter((p) => p.featured); }
export async function getServices() { return services; }
