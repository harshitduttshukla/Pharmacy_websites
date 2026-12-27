import multer from "multer";
import { env } from "../config/env.js";
import { badRequest } from "../lib/errors.js";

export type UploadKind = "image" | "document" | "spreadsheet" | "pricelist";

const RULES: Record<UploadKind, { mimes: string[]; exts: string[]; maxMb: number }> = {
  image: { mimes: ["image/png", "image/jpeg", "image/webp"], exts: ["png", "jpg", "jpeg", "webp"], maxMb: Math.min(env.MAX_UPLOAD_MB, 5) },
  document: {
    mimes: ["application/pdf", "image/png", "image/jpeg"],
    exts: ["pdf", "png", "jpg", "jpeg"],
    maxMb: env.MAX_UPLOAD_MB,
  },
  pricelist: {
    mimes: [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ],
    exts: ["pdf", "png", "jpg", "jpeg", "xlsx"],
    maxMb: env.MAX_UPLOAD_MB,
  },
  spreadsheet: {
    mimes: [
      "text/csv",
      "application/csv",
      "text/plain",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/octet-stream",
    ],
    exts: ["csv", "xlsx"],
    maxMb: env.MAX_UPLOAD_MB,
  },
};

export function uploadSingle(kind: UploadKind, field = "file") {
  const rule = RULES[kind];
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: rule.maxMb * 1024 * 1024, files: 1, fields: 20 },
    fileFilter: (_req, file, cb) => {
      const ext = (file.originalname.split(".").pop() ?? "").toLowerCase();
      if (!rule.exts.includes(ext) || !rule.mimes.includes(file.mimetype)) {
        return cb(badRequest(`Unsupported file type. Allowed: ${rule.exts.join(", ")}`));
      }
      cb(null, true);
    },
  }).single(field);
}

/** Verifies the file's magic bytes match its claimed type (prevents renamed executables / HTML). */
export function sniffFile(buf: Buffer, originalName: string): { ext: string; mime: string } {
  const ext = (originalName.split(".").pop() ?? "").toLowerCase();
  const startsWith = (...bytes: number[]) => bytes.every((b, i) => buf[i] === b);
  if (startsWith(0x89, 0x50, 0x4e, 0x47)) return { ext: "png", mime: "image/png" };
  if (startsWith(0xff, 0xd8, 0xff)) return { ext: "jpg", mime: "image/jpeg" };
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return { ext: "webp", mime: "image/webp" };
  if (buf.subarray(0, 5).toString() === "%PDF-") return { ext: "pdf", mime: "application/pdf" };
  if (startsWith(0x50, 0x4b, 0x03, 0x04) && ext === "xlsx")
    return { ext: "xlsx", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
  if (ext === "csv") {
    const head = buf.subarray(0, 2048).toString("utf8");
    // Reject binary or markup content masquerading as CSV
    if (/\u0000/.test(head) || /<\s*(script|html|svg)/i.test(head)) throw badRequest("File content does not look like CSV");
    return { ext: "csv", mime: "text/csv" };
  }
  throw badRequest("File content does not match an allowed type");
}

export function requireFile(file: Express.Multer.File | undefined, allowed: string[]) {
  if (!file) throw badRequest("Please choose a file to upload");
  const sniffed = sniffFile(file.buffer, file.originalname);
  if (!allowed.includes(sniffed.ext)) throw badRequest(`Unsupported file type. Allowed: ${allowed.join(", ")}`);
  return sniffed;
}
