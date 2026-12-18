import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

/** Aligne le compte admin sur ADMIN_EMAIL et ADMIN_PASSWORD à chaque démarrage. */
export async function ensureAdminFromEnv(): Promise<void> {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || "").trim();
  if (!email || password.length < 8) {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD absents ou trop courts : compte admin inchangé.");
    return;
  }

  const prisma = new PrismaClient();
  try {
    const hashed = await bcrypt.hash(password, 10);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      await prisma.user.update({
        where: { id: existing.id },
        data: { password: hashed, role: "ADMIN" },
      });
      console.log("Compte admin synchronisé au démarrage:", email);
      return;
    }
    await prisma.user.create({
      data: { email, password: hashed, role: "ADMIN" },
    });
    console.log("Compte admin créé au démarrage:", email);
  } finally {
    await prisma.$disconnect();
  }
}
