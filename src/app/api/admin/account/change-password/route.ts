import { z } from "zod";
import { hash, verify } from "@node-rs/argon2";
import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requireActiveUser } from "@/server/authorization/guards";
const schema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(12) });
export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    if (!user.passwordHash || !(await verify(user.passwordHash, body.currentPassword).catch(() => false))) {
      throw new ApiError("INVALID_CREDENTIALS", "Current password is incorrect", 401);
    }
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hash(body.newPassword) } });
    await prisma.session.deleteMany({ where: { userId: user.id } });
    await prisma.activityLog.create({ data: { userId: user.id, action: "PASSWORD_CHANGED", entityType: "User", entityId: user.id } });
    return ok({ changed: true }, "Password changed. Please sign in again.");
  } catch (e) { return fail(e); }
}
