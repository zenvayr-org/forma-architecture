import { ok, fail } from "@/lib/api-response";
import { getActiveServices } from "@/server/services/content";
export async function GET() {
  try { return ok(await getActiveServices()); } catch (e) { return fail(e); }
}
