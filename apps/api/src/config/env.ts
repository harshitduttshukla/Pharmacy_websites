import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

// Load the monorepo root .env (if present) without overriding variables already set by the environment.
const rootEnv = resolve(import.meta.dirname, "../../../../.env");
if (existsSync(rootEnv) && !process.env.PHARMASETU_SKIP_DOTENV) {
  try {
    process.loadEnvFile(rootEnv);
  } catch {
    /* ignore malformed env file; validation below reports missing values */
  }
}

const bool = (def: boolean) =>
  z
    .enum(["true", "false", "1", "0", ""])
    .optional()
    .transform((v) => (v === undefined || v === "" ? def : v === "true" || v === "1"));

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.string().url(),
    API_PORT: z.coerce.number().int().default(4400),
    WEB_ORIGIN: z.string().default("http://localhost:3000"),
    PUBLIC_BASE_URL: z.string().url().default("http://localhost:3000"),
    JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
    REFRESH_TOKEN_PEPPER: z.string().min(32, "REFRESH_TOKEN_PEPPER must be at least 32 characters"),
    ACCESS_TOKEN_TTL_MINUTES: z.coerce.number().int().min(1).max(120).default(15),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
    COOKIE_SECURE: bool(false),
    STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
    UPLOAD_DIR: z.string().default("./uploads"),
    MAX_UPLOAD_MB: z.coerce.number().min(1).max(50).default(8),
    S3_ENDPOINT: z.string().optional(),
    S3_REGION: z.string().default("ap-south-1"),
    S3_BUCKET: z.string().optional(),
    S3_ACCESS_KEY_ID: z.string().optional(),
    S3_SECRET_ACCESS_KEY: z.string().optional(),
    S3_PUBLIC_BASE_URL: z.string().optional(),
    // Demo logins default to OFF in production; a hosted client demo must opt in explicitly.
    DEMO_ACCOUNTS_ENABLED: bool(process.env.NODE_ENV !== "production"),
    ADMIN_DEMO_LOGIN_ENABLED: bool(process.env.NODE_ENV !== "production"),
    ADMIN_IP_ALLOWLIST: z.string().default(""),
    DEMO_RESET_INTERVAL_HOURS: z.coerce.number().min(0).default(0),
    ALLOW_DEMO_SEED_IN_PRODUCTION: bool(false),
    TRUST_PROXY: z.string().default("loopback"),
    RATE_LIMIT_DISABLED: bool(false),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production") {
      if (/localhost|127\.0\.0\.1/.test(env.PUBLIC_BASE_URL))
        ctx.addIssue({ code: "custom", path: ["PUBLIC_BASE_URL"], message: "PUBLIC_BASE_URL must be a public URL in production" });
      if (env.JWT_ACCESS_SECRET.startsWith("change-me"))
        ctx.addIssue({ code: "custom", path: ["JWT_ACCESS_SECRET"], message: "Set a real secret in production" });
      if (env.REFRESH_TOKEN_PEPPER.startsWith("change-me"))
        ctx.addIssue({ code: "custom", path: ["REFRESH_TOKEN_PEPPER"], message: "Set a real pepper in production" });
      if (!env.COOKIE_SECURE)
        ctx.addIssue({ code: "custom", path: ["COOKIE_SECURE"], message: "COOKIE_SECURE must be true in production" });
    }
    if (env.STORAGE_DRIVER === "s3" && (!env.S3_BUCKET || !env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY))
      ctx.addIssue({ code: "custom", path: ["STORAGE_DRIVER"], message: "S3 storage requires S3_BUCKET and credentials" });
  });

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("❌ Invalid environment configuration:");
  for (const issue of parsed.error.issues) console.error(`   • ${issue.path.join(".")}: ${issue.message}`);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";
export const isTest = env.NODE_ENV === "test";
export const allowedOrigins = env.WEB_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean);
export const adminIpAllowlist = env.ADMIN_IP_ALLOWLIST.split(",").map((s) => s.trim()).filter(Boolean);
export const uploadRoot = resolve(process.cwd(), env.UPLOAD_DIR);
