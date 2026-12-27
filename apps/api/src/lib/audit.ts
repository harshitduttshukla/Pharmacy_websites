import type { Request } from "express";
import { prisma, type Prisma, type Tx } from "./prisma.js";

export interface AuditInput {
  tenantId?: string | null;
  userId?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  summary: string;
  metadata?: Prisma.InputJsonValue;
  ip?: string | null;
}

/** Writes an audit record. Pass a transaction client to make the audit entry atomic with the change. */
export async function audit(input: AuditInput, db: Tx | typeof prisma = prisma) {
  await db.auditLog.create({
    data: {
      tenantId: input.tenantId ?? null,
      userId: input.userId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      summary: input.summary.slice(0, 500),
      metadata: input.metadata,
      ip: input.ip ?? null,
    },
  });
}

/** Convenience: audit from a request context (tenant + user + IP pulled from req). */
export function auditReq(req: Request, input: Omit<AuditInput, "tenantId" | "userId" | "ip"> & { tenantId?: string | null }, db?: Tx) {
  return audit(
    {
      ...input,
      tenantId: input.tenantId !== undefined ? input.tenantId : (req.tenant?.id ?? null),
      userId: req.user?.id ?? null,
      ip: req.ip ?? null,
    },
    db,
  );
}
