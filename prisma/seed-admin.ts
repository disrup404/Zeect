import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Zeecity Store Admin";
  if (!email || !password || password.length < 14) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 14 characters) before running this script.");
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: "ADMIN", isActive: true },
    create: { email, name, passwordHash, role: "ADMIN", isActive: true },
  });
  console.log(`Admin account provisioned: ${email}`);
}

main().finally(async () => prisma.$disconnect());
