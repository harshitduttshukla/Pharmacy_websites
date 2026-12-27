import { execSync } from "node:child_process";
import { resolve } from "node:path";

/** Applies migrations to the test database once per run. Seeding happens per file via resetDemo(). */
export default function setup() {
  const url = process.env.PHARMASETU_TEST_DATABASE_URL ?? "";
  if (!/_test\b|test/.test(new URL(url).pathname)) {
    throw new Error(`Refusing to run tests against a non-test database: ${new URL(url).pathname}`);
  }
  execSync("npx prisma migrate deploy", {
    cwd: resolve(import.meta.dirname, "../.."),
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });
}
