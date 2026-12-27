import { ok, fail, ApiError } from "@/lib/api-response";
import { getActiveServices } from "@/server/services/content";
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const service = (await getActiveServices()).find((s) => s.slug === slug);
    if (!service) throw new ApiError("NOT_FOUND", "Service not found", 404);
    return ok(service);
  } catch (e) { return fail(e); }
}
