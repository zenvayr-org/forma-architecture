import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
const schema = z.object({ body: z.string().min(1).max(4000) });
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("customers:read");
    const { id } = await params;
    const { body } = schema.parse(await req.json());
    const note = await prisma.leadNote.create({
      data: { inquiryId: id, authorId: user.id, content: body },
      include: { author: { select: { name: true } } },
    });
    return ok(note, "Note added", 201);
  } catch (e) { return fail(e); }
}
