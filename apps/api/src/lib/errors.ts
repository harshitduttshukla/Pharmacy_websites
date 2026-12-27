import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError, type ZodType } from "zod";
import { isProd } from "../config/env.js";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code: string = "ERROR",
    public details?: unknown,
  ) {
    super(message);
  }
}

export const badRequest = (msg: string, details?: unknown) => new HttpError(400, msg, "BAD_REQUEST", details);
export const unauthorized = (msg = "Authentication required") => new HttpError(401, msg, "UNAUTHENTICATED");
export const forbidden = (msg = "You do not have permission to perform this action") => new HttpError(403, msg, "FORBIDDEN");
export const notFound = (msg = "Not found") => new HttpError(404, msg, "NOT_FOUND");
export const conflict = (msg: string, details?: unknown) => new HttpError(409, msg, "CONFLICT", details);

/** Validates input with a Zod schema and throws a 400 with field errors on failure. */
export function parse<T extends ZodType>(schema: T, data: unknown): import("zod").output<T> {
  const r = schema.safeParse(data);
  if (!r.success) throw zodToHttp(r.error);
  return r.data;
}

export function zodToHttp(err: ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const i of err.issues) {
    const k = i.path.join(".") || "_";
    if (!fieldErrors[k]) fieldErrors[k] = i.message;
  }
  return new HttpError(400, "Please check the highlighted fields", "VALIDATION_ERROR", { fieldErrors });
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } });
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) err = zodToHttp(err);
  // Prisma known errors (unique constraint / not found)
  if (err?.code === "P2002") err = new HttpError(409, "A record with these details already exists", "CONFLICT", { target: err.meta?.target });
  if (err?.code === "P2025") err = notFound();
  // Multer
  if (err?.name === "MulterError") {
    err = new HttpError(400, err.code === "LIMIT_FILE_SIZE" ? "File is too large" : `Upload error: ${err.message}`, "UPLOAD_ERROR");
  }
  if (err?.type === "entity.too.large") err = new HttpError(413, "Request body too large", "PAYLOAD_TOO_LARGE");
  if (err?.type === "entity.parse.failed") err = badRequest("Malformed JSON body");

  if (err instanceof HttpError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } });
    return;
  }
  console.error(`[api] ${req.method} ${req.originalUrl}`, err);
  res.status(500).json({ error: { code: "INTERNAL", message: isProd ? "Something went wrong" : String(err?.message ?? err) } });
};
