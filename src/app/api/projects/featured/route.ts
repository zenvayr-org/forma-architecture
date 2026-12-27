import { ok, fail } from "@/lib/api-response";
import { getPublishedProjects } from "@/server/services/content";
export async function GET() {
  try {
    const projects = await getPublishedProjects();
    return ok(projects.filter((p) => p.featured));
  } catch (e) { return fail(e); }
}
