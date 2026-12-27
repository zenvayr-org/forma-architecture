import { config } from "dotenv";
config({ path: ".env.local" });
config();
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { hash } from "@node-rs/argon2";
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL! }) });
async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_INITIAL_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD in .env.local");
  if (password.length < 12) throw new Error("Initial admin password must be at least 12 characters");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) { console.log("Admin already exists; not overwriting."); return; }
  const user = await prisma.user.create({
    data: { name: "Muhammad Humayun", email, passwordHash: await hash(password), role: "SUPER_ADMIN", isActive: true },
  });
  await prisma.activityLog.create({ data: { userId: user.id, action: "ADMIN_BOOTSTRAPPED", entityType: "User", entityId: user.id } });
  console.log(`SUPER_ADMIN created for ${email}. Remove ADMIN_INITIAL_PASSWORD from .env.local now.`);
}
main().finally(() => prisma.$disconnect());
