import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { verify } from "@node-rs/argon2";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/server/authorization/rate-limit";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/admin/login" },
  trustHost: true,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const email = parsed.data.email.toLowerCase().trim();
        const limit = await checkRateLimit(`login:${email}`, 5, 15 * 60);
        if (!limit.allowed) return null;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash || !user.isActive) {
          await prisma.activityLog.create({
            data: { action: "LOGIN_FAILED", entityType: "User", sanitizedMetadata: { emailDomain: email.split("@")[1] ?? "" } },
          }).catch(() => undefined);
          return null;
        }
        const valid = await verify(user.passwordHash, parsed.data.password).catch(() => false);
        if (!valid) {
          await prisma.activityLog.create({
            data: { userId: user.id, action: "LOGIN_FAILED", entityType: "User", entityId: user.id },
          }).catch(() => undefined);
          return null;
        }
        await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
        await prisma.activityLog.create({
          data: { userId: user.id, action: "LOGIN_SUCCESS", entityType: "User", entityId: user.id },
        }).catch(() => undefined);
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
      }
      // Recheck account status/role on every request for sensitive ops.
      if (token.id) {
        const fresh = await prisma.user.findUnique({
          where: { id: token.id as string }, select: { isActive: true, role: true },
        }).catch(() => null);
        if (!fresh?.isActive) return null;
        token.role = fresh.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
  },
});
