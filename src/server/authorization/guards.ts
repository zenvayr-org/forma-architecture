import "server-only";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api-response";
export type Role = "SUPER_ADMIN" | "ADMIN" | "EDITOR";
export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
  return session;
}
export async function requireActiveUser() {
  const session = await requireSession();
  const user = await prisma.user.findUnique({ where: { id: session.user!.id } });
  if (!user?.isActive) throw new ApiError("UNAUTHORIZED", "Account is disabled", 401);
  return user;
}
export async function requireRole(...roles: Role[]) {
  const user = await requireActiveUser();
  if (!roles.includes(user.role as Role)) {
    await prisma.activityLog.create({
      data: { userId: user.id, action: "UNAUTHORIZED_ACCESS", entityType: "Role", sanitizedMetadata: { required: roles } },
    }).catch(() => undefined);
    throw new ApiError("FORBIDDEN", "You do not have permission for this action", 403);
  }
  return user;
}
const PERMISSIONS: Record<string, Role[]> = {
  "users:manage": ["SUPER_ADMIN"],
  "settings:manage": ["SUPER_ADMIN"],
  "pricing:manage": ["SUPER_ADMIN", "ADMIN"],
  "customers:read": ["SUPER_ADMIN", "ADMIN"],
  "quotes:manage": ["SUPER_ADMIN", "ADMIN"],
  "projects:manage": ["SUPER_ADMIN", "ADMIN", "EDITOR"],
  "services:manage": ["SUPER_ADMIN", "ADMIN", "EDITOR"],
  "analytics:read": ["SUPER_ADMIN", "ADMIN"],
};
export async function requirePermission(permission: keyof typeof PERMISSIONS) {
  return requireRole(...PERMISSIONS[permission]);
}
