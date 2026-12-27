import { z } from "zod";
import { hash } from "@node-rs/argon2";
import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { requireRole } from "@/server/authorization/guards";
const createSchema = z.object({
  name: z.string().min(2), email: z.string().email(),
  password: z.string().min(12), role: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]),
});
export async function GET() {
  try {
    await requireRole("SUPER_ADMIN");
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, isActive: true, lastLoginAt: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });
    return ok(users);
  } catch (e) { return fail(e); }
}
export async function POST(req: Request) {
  try {
    const actor = await requireRole("SUPER_ADMIN");
    const body = createSchema.parse(await req.json());
    const user = await prisma.user.create({
      data: { name: body.name, email: body.email.toLowerCase(), passwordHash: await hash(body.password), role: body.role },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    await prisma.activityLog.create({ data: { userId: actor.id, action: "USER_CREATED", entityType: "User", entityId: user.id, sanitizedMetadata: { role: user.role } } });
    return ok(user, "User created", 201);
  } catch (e) { return fail(e); }
}
