import { createApp } from "./app.js";
import { env, isProd } from "./config/env.js";
import { prisma } from "./lib/prisma.js";
import { runAllReminders } from "./services/notification.service.js";

const app = createApp();
const server = app.listen(env.API_PORT, () => {
  console.log(`✅ PharmaSetu API listening on http://localhost:${env.API_PORT} (${env.NODE_ENV})`);
});

// Hourly reminder sweep (weekly stock freshness, licence validity, near-expiry batches).
const reminderTimer = setInterval(() => void runAllReminders().catch((e) => console.error("[reminders]", e)), 60 * 60 * 1000);
setTimeout(() => void runAllReminders().catch(() => undefined), 10_000);

// Optional periodic reset of disposable demo data on a publicly hosted demo server.
let demoTimer: NodeJS.Timeout | undefined;
if (env.DEMO_RESET_INTERVAL_HOURS > 0) {
  if (isProd && !env.ALLOW_DEMO_SEED_IN_PRODUCTION) {
    console.warn("[demo] DEMO_RESET_INTERVAL_HOURS ignored: demo seeding is not allowed in production");
  } else {
    demoTimer = setInterval(
      async () => {
        const { seedDemo } = await import("./seed/demo.js");
        await seedDemo(prisma, { reset: true }).catch((e) => console.error("[demo reset]", e));
        console.log("[demo] demo tenants reset");
      },
      env.DEMO_RESET_INTERVAL_HOURS * 3600 * 1000,
    );
  }
}

async function shutdown() {
  clearInterval(reminderTimer);
  if (demoTimer) clearInterval(demoTimer);
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
