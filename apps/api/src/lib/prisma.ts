import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../config/env.js";
import { PrismaClient } from "../generated/prisma/client.js";

export * from "../generated/prisma/client.js";

const globalForPrisma = globalThis as unknown as { __pharmasetuPrisma?: PrismaClient };

export function createPrismaClient(url: string = env.DATABASE_URL) {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

export const prisma = globalForPrisma.__pharmasetuPrisma ?? createPrismaClient();
if (env.NODE_ENV !== "production") globalForPrisma.__pharmasetuPrisma = prisma;

export type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
