import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { slugify } from "@/server/validators/content";
const schema = z.object({ name: z.string().min(2), description: z.string().optional(), sortOrder: z.number().int().default(0) });
export async function GET() {
  try {
    await requirePermission("projects:manage");
    return ok(await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { projects: true } } } }));
  } catch (e) { return fail(e); }
}
export async function POST(req: Request) {
  try {
    await requirePermission("projects:manage");
    const body = schema.parse(await req.json());
    return ok(await prisma.category.create({ data: { ...body, slug: slugify(body.name) } }), "Category created", 201);
  } catch (e) { return fail(e); }
}
