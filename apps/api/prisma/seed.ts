import { env, isProd } from "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";
import { DEMO_ACCOUNTS, seedBase, seedDemo } from "../src/seed/demo.js";

async function main() {
  const reset = process.argv.includes("--reset");
  const skipDemo = process.env.SEED_DEMO === "false";
  if (isProd && !env.ALLOW_DEMO_SEED_IN_PRODUCTION) {
    console.log("NODE_ENV=production: seeding reference data only (demo seeding disabled).");
    await seedBase(prisma);
    return;
  }
  if (skipDemo) {
    await seedBase(prisma);
    console.log("✔ Reference data seeded (SEED_DEMO=false)");
    return;
  }
  const t0 = Date.now();
  const summary = await seedDemo(prisma, { reset });
  console.log(`✔ Demo data ${reset ? "reset" : "seeded"} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  for (const [slug, n] of Object.entries(summary)) console.log(`   • ${slug}: ${n} inventory records`);
  console.log("\nDemo accounts (development/demo only):");
  for (const a of Object.values(DEMO_ACCOUNTS)) console.log(`   ${a.email.padEnd(28)} ${a.password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
