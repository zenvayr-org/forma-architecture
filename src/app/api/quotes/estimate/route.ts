import { ok, fail } from "@/lib/api-response";
import { estimateSchema } from "@/server/validators/quote";
import { calculateServerEstimate } from "@/server/pricing/engine";
export async function POST(req: Request) {
  try {
    const body = estimateSchema.parse(await req.json());
    return ok(await calculateServerEstimate(body));
  } catch (e) { return fail(e); }
}
