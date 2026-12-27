import { execSync } from "node:child_process";
import { resolve } from "node:path";

/** Reseeds the demo tenants (development database only) so every run starts from the same data. */
export default function globalSetup() {
  if (process.env.E2E_SKIP_RESET === "1") return;
  execSync("npm run demo:reset", { cwd: resolve(__dirname, "../../.."), stdio: "inherit" });
}
