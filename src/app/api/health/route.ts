import { prisma } from "@/lib/prisma";
import { appMode } from "@/lib/app-mode";
export const dynamic = "force-dynamic";
export async function GET() {
  let database = "unavailable";
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = "ok";
  } catch { /* safe generic status only */ }
  return Response.json(
    { status: database === "ok" ? "ok" : "degraded", database, mode: appMode },
    { status: database === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
