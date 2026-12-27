import { randomBytes } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, normalize, sep } from "node:path";
import { env, uploadRoot } from "../config/env.js";

/**
 * Storage abstraction. Keys look like `public/<tenantId>/logos/abc.png` or `private/<tenantId>/licences/x.pdf`.
 * - `public/…` objects are served at /uploads/public/… (local) or from S3_PUBLIC_BASE_URL.
 * - `private/…` objects are only streamed through authenticated, tenant-checked API routes.
 */
export interface StorageAdapter {
  put(key: string, data: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  publicUrl(key: string): string;
}

function assertSafeKey(key: string) {
  if (!/^(public|private)\/[A-Za-z0-9_\-./]+$/.test(key) || key.includes("..")) throw new Error(`Unsafe storage key: ${key}`);
}

class LocalStorage implements StorageAdapter {
  private path(key: string) {
    assertSafeKey(key);
    const p = normalize(join(uploadRoot, key));
    if (!p.startsWith(uploadRoot + sep)) throw new Error("Path traversal blocked");
    return p;
  }
  async put(key: string, data: Buffer) {
    const p = this.path(key);
    await mkdir(dirname(p), { recursive: true });
    await writeFile(p, data);
  }
  async get(key: string) {
    return readFile(this.path(key));
  }
  async delete(key: string) {
    await rm(this.path(key), { force: true });
  }
  publicUrl(key: string) {
    assertSafeKey(key);
    if (!key.startsWith("public/")) throw new Error("Private objects have no public URL");
    return `/uploads/${key}`;
  }
}

class S3Storage implements StorageAdapter {
  private clientPromise = import("@aws-sdk/client-s3").then(
    (m) =>
      ({
        m,
        client: new m.S3Client({
          region: env.S3_REGION,
          endpoint: env.S3_ENDPOINT || undefined,
          forcePathStyle: Boolean(env.S3_ENDPOINT),
          credentials: { accessKeyId: env.S3_ACCESS_KEY_ID!, secretAccessKey: env.S3_SECRET_ACCESS_KEY! },
        }),
      }) as const,
  );
  async put(key: string, data: Buffer, contentType: string) {
    assertSafeKey(key);
    const { m, client } = await this.clientPromise;
    await client.send(new m.PutObjectCommand({ Bucket: env.S3_BUCKET, Key: key, Body: data, ContentType: contentType }));
  }
  async get(key: string) {
    assertSafeKey(key);
    const { m, client } = await this.clientPromise;
    const out = await client.send(new m.GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key }));
    return Buffer.from(await out.Body!.transformToByteArray());
  }
  async delete(key: string) {
    assertSafeKey(key);
    const { m, client } = await this.clientPromise;
    await client.send(new m.DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: key }));
  }
  publicUrl(key: string) {
    assertSafeKey(key);
    if (!key.startsWith("public/")) throw new Error("Private objects have no public URL");
    return `${(env.S3_PUBLIC_BASE_URL ?? "").replace(/\/+$/, "")}/${key}`;
  }
}

export const storage: StorageAdapter = env.STORAGE_DRIVER === "s3" ? new S3Storage() : new LocalStorage();

export function makeKey(visibility: "public" | "private", tenantId: string, folder: string, ext: string) {
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 5) || "bin";
  return `${visibility}/${tenantId}/${folder}/${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${safeExt}`;
}

/** Turns a stored public URL back into a key (for deletion of replaced images). */
export function keyFromPublicUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/(public\/[A-Za-z0-9_\-./]+)$/);
  return m ? m[1] : null;
}
