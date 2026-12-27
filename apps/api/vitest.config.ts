import { existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { defineConfig } from "vitest/config";

// Tests run against a SEPARATE database (TEST_DATABASE_URL), never the development one.
const rootEnvPath = resolve(import.meta.dirname, "../../.env");
const fileEnv = existsSync(rootEnvPath) ? parseEnv(readFileSync(rootEnvPath, "utf8")) : {};
const pick = (k: string, def: string) => process.env[k] ?? fileEnv[k] ?? def;

const testDb = pick("TEST_DATABASE_URL", "postgresql://pharmasetu:pharmasetu@localhost:5544/pharmasetu_test?schema=public");

// Global setup runs in this (main) process, so hand it the test database URL directly.
process.env.PHARMASETU_TEST_DATABASE_URL = testDb;

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    globalSetup: ["./src/test/global-setup.ts"],
    fileParallelism: false, // one shared test database
    testTimeout: 30_000,
    hookTimeout: 120_000,
    env: {
      NODE_ENV: "test",
      PHARMASETU_SKIP_DOTENV: "1",
      DATABASE_URL: testDb,
      JWT_ACCESS_SECRET: pick("JWT_ACCESS_SECRET", "test-access-secret-0123456789abcdefghijklmnop"),
      REFRESH_TOKEN_PEPPER: pick("REFRESH_TOKEN_PEPPER", "test-refresh-pepper-0123456789abcdefghijklmn"),
      PUBLIC_BASE_URL: "https://pharmasetu.test",
      WEB_ORIGIN: "http://localhost:3000",
      COOKIE_SECURE: "false",
      RATE_LIMIT_DISABLED: "true",
      DEMO_ACCOUNTS_ENABLED: "true",
      ADMIN_DEMO_LOGIN_ENABLED: "true",
      STORAGE_DRIVER: "local",
      UPLOAD_DIR: resolve(tmpdir(), "pharmasetu-test-uploads"),
    },
  },
});
