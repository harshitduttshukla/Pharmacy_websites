/**
 * Creates (or promotes) a real platform administrator. Use this in production instead of demo accounts.
 *   ADMIN_EMAIL=you@company.in ADMIN_NAME="Your Name" ADMIN_PASSWORD='…' npx tsx prisma/create-admin.ts
 * The password is read from the environment so it never appears in shell history arguments or logs.
 */
import { passwordPolicy } from "@pharmasetu/shared";
import { z } from "zod";
import { audit } from "../src/lib/audit.js";
import { prisma } from "../src/lib/prisma.js";
import { hashPassword } from "../src/services/auth.service.js";

const input = z
  .object({
    ADMIN_EMAIL: z.string().trim().toLowerCase().email(),
    ADMIN_NAME: z.string().trim().min(2).max(120),
    ADMIN_PASSWORD: passwordPolicy,
  })
  .safeParse(process.env);

if (!input.success) {
  console.error("Set ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD (10+ chars with upper, lower case and a number).");
  for (const i of input.error.issues) console.error(`  • ${i.path.join(".")}: ${i.message}`);
  process.exit(1);
}
const { ADMIN_EMAIL: email, ADMIN_NAME: name, ADMIN_PASSWORD: password } = input.data;
if (email.endsWith(".example")) {
  console.error("Use a real email address (the .example domain is reserved for demo accounts).");
  process.exit(1);
}

const passwordHash = await hashPassword(password);
const user = await prisma.user.upsert({
  where: { email },
  create: { email, name, passwordHash, isPlatformAdmin: true, isDemo: false },
  update: { name, passwordHash, isPlatformAdmin: true, isDemo: false, status: "ACTIVE", failedLogins: 0, lockedUntil: null },
});
await prisma.refreshSession.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date(), revokeReason: "admin-cli" } });
await audit({ userId: user.id, action: "admin.user.created_cli", entityType: "User", entityId: user.id, summary: `Platform admin ${email} created/updated from the command line` });
console.log(`✔ Platform admin ready: ${email}`);
await prisma.$disconnect();
