import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

/** ID fixe pour le customer "public" utilisé par les demandes de devis anonymes */
export const PUBLIC_CUSTOMER_ID = "public-customer-evaltravaux";

async function ensurePublicCustomer() {
  const existing = await prisma.customer.findUnique({
    where: { id: PUBLIC_CUSTOMER_ID },
  });
  if (existing) {
    console.log("Customer public déjà existant:", PUBLIC_CUSTOMER_ID);
    return;
  }

  const hashedPassword = await bcrypt.hash("public-no-login-" + Date.now(), 10);
  const user = await prisma.user.create({
    data: {
      email: "public@evaltravaux.internal",
      password: hashedPassword,
      role: "CUSTOMER",
    },
  });

  await prisma.customer.create({
    data: {
      id: PUBLIC_CUSTOMER_ID,
      userId: user.id,
      firstName: "Public",
      lastName: "Anonyme",
      city: null,
    },
  });

  console.log("Customer public créé:", PUBLIC_CUSTOMER_ID);
  console.log("→ Définissez NEXT_PUBLIC_PUBLIC_CUSTOMER_ID=" + PUBLIC_CUSTOMER_ID + " sur le frontend");
}

/** Compte admin créé/mis à jour si ADMIN_EMAIL + ADMIN_PASSWORD sont définis. */
async function ensureAdminUser() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || "").trim();
  if (!email || !password) {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD non définis : aucun compte admin créé par le seed.");
    return;
  }
  if (password.length < 8) {
    console.warn("ADMIN_PASSWORD trop court (< 8) : compte admin non créé.");
    return;
  }

  const hashed = await bcrypt.hash(password, 10);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { password: hashed, role: "ADMIN" },
    });
    console.log("Compte admin mis à jour:", email);
    return;
  }

  await prisma.user.create({
    data: {
      email,
      password: hashed,
      role: "ADMIN",
    },
  });
  console.log("Compte admin créé:", email);
}

async function main() {
  await ensurePublicCustomer();
  await ensureAdminUser();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
