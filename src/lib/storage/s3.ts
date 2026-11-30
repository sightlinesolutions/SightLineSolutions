import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getStorageConfig, isS3StorageConfigured } from "@/lib/env";
import {
  detectFileSignature,
  doesSignatureMatchExtension,
  sanitizeDisplayFileName,
  UPLOAD_POLICIES,
  type UploadPurpose,
  validateDeclaredUpload,
} from "./validation";

const LOCAL_UPLOAD_ROOT = path.resolve(process.cwd(), ".local-uploads");

function getS3Client(): S3Client {
  const cfg = getStorageConfig();
  if (!cfg.accessKeyId || !cfg.secretAccessKey) {
    throw new Error("Object storage credentials are not configured.");
  }

  return new S3Client({
    region: cfg.region,
    endpoint: cfg.endpoint,
    forcePathStyle: cfg.forcePathStyle,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
}

function getBucketForVisibility(visibility: "public" | "private"): string {
  const cfg = getStorageConfig();
  if (visibility === "public" && cfg.publicBucket) {
    return cfg.publicBucket;
  }
  if (!cfg.bucket) {
    throw new Error("STORAGE_BUCKET is not configured.");
  }
  return cfg.bucket;
}

export function isLocalDevStorageFallbackActive(): boolean {
  return !isS3StorageConfigured() && process.env.NODE_ENV !== "production";
}

export function isAnyStorageAvailable(): boolean {
  return isS3StorageConfigured() || isLocalDevStorageFallbackActive();
}

export function buildPublicAssetUrl(storageKey: string): string {
  const cleanKey = storageKey.replace(/^\/+/, "");
  if (isS3StorageConfigured()) {
    const cfg = getStorageConfig();
    if (cfg.publicBaseUrl) {
      return `${cfg.publicBaseUrl}/${cleanKey}`;
    }
    if (cfg.publicBucket && cfg.isNeonStorage && cfg.endpoint) {
      return `${cfg.endpoint.replace(/\/+$/, "")}/${cfg.publicBucket}/${cleanKey}`;
    }
    return `/api/uploads/public-image?key=${encodeURIComponent(cleanKey)}`;
  }
  return `/api/uploads/local-public?key=${encodeURIComponent(cleanKey)}`;
}

export async function createPresignedUpload(input: {
  purpose: UploadPurpose;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}): Promise<{
  uploadUrl: string;
  storageKey: string;
  publicUrl: string | null;
  mode: "s3" | "local-dev";
}> {
  const check = validateDeclaredUpload(input);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const policy = UPLOAD_POLICIES[input.purpose];
  const prefix =
    policy.visibility === "public"
      ? "public/portfolio"
      : `private/quarantine/${input.purpose}`;
  const storageKey = `${prefix}/${randomUUID()}${check.extension}`;

  if (isS3StorageConfigured()) {
    const client = getS3Client();
    const bucket = getBucketForVisibility(policy.visibility);
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: storageKey,
      ContentType: input.mimeType,
      ContentLength: input.sizeBytes,
    });
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
    return {
      uploadUrl,
      storageKey,
      publicUrl:
        policy.visibility === "public" ? buildPublicAssetUrl(storageKey) : null,
      mode: "s3",
    };
  }

  if (isLocalDevStorageFallbackActive()) {
    return {
      uploadUrl: `/api/uploads/local-put?key=${encodeURIComponent(storageKey)}&purpose=${encodeURIComponent(input.purpose)}`,
      storageKey,
      publicUrl:
        policy.visibility === "public" ? buildPublicAssetUrl(storageKey) : null,
      mode: "local-dev",
    };
  }

  throw new Error(
    "Object storage is not configured in production. Set STORAGE_* environment variables.",
  );
}

function assertSafeKey(storageKey: string): string {
  const normalized = storageKey.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!normalized || normalized.includes("..") || normalized.startsWith("/")) {
    throw new Error("Invalid storage key.");
  }
  return normalized;
}

export async function writeLocalUploadBytes(
  rawKey: string,
  bytes: Buffer,
  purpose: UploadPurpose,
): Promise<void> {
  if (!isLocalDevStorageFallbackActive()) {
    throw new Error("Local upload route is disabled.");
  }
  const safeKey = assertSafeKey(rawKey);
  const policy = UPLOAD_POLICIES[purpose];
  if (bytes.byteLength <= 0 || bytes.byteLength > policy.maxBytes) {
    throw new Error("File size violates upload policy.");
  }
  const ext = path.extname(safeKey).toLowerCase();
  const signature = detectFileSignature(bytes.subarray(0, 64));
  if (!doesSignatureMatchExtension(signature, ext)) {
    throw new Error("File contents do not match the declared extension.");
  }
  const fullPath = path.resolve(LOCAL_UPLOAD_ROOT, safeKey);
  if (!fullPath.startsWith(LOCAL_UPLOAD_ROOT)) {
    throw new Error("Invalid local storage path.");
  }
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, bytes);
}

export async function readLocalPublicFile(rawKey: string): Promise<{
  buffer: Buffer;
  ext: string;
}> {
  if (!isLocalDevStorageFallbackActive()) {
    throw new Error("Local public storage is disabled.");
  }
  const safeKey = assertSafeKey(rawKey);
  if (!safeKey.startsWith("public/portfolio/")) {
    throw new Error("Forbidden storage prefix.");
  }
  const fullPath = path.resolve(LOCAL_UPLOAD_ROOT, safeKey);
  if (!fullPath.startsWith(LOCAL_UPLOAD_ROOT)) {
    throw new Error("Invalid local storage path.");
  }
  const buffer = await readFile(fullPath);
  return { buffer, ext: path.extname(safeKey).toLowerCase() };
}

export async function readLocalPrivateFile(rawKey: string): Promise<Buffer> {
  if (!isLocalDevStorageFallbackActive()) {
    throw new Error("Local private storage is disabled.");
  }
  const safeKey = assertSafeKey(rawKey);
  if (!safeKey.startsWith("private/")) {
    throw new Error("Forbidden storage prefix.");
  }
  const fullPath = path.resolve(LOCAL_UPLOAD_ROOT, safeKey);
  if (!fullPath.startsWith(LOCAL_UPLOAD_ROOT)) {
    throw new Error("Invalid local storage path.");
  }
  return readFile(fullPath);
}

export async function readS3ObjectBytes(input: {
  storageKey: string;
  visibility: "public" | "private";
}): Promise<{ bytes: Uint8Array; contentType?: string }> {
  const safeKey = assertSafeKey(input.storageKey);
  if (input.visibility === "public" && !safeKey.startsWith("public/portfolio/")) {
    throw new Error("Forbidden public storage key.");
  }
  if (input.visibility === "private" && !safeKey.startsWith("private/")) {
    throw new Error("Forbidden private storage key.");
  }

  const client = getS3Client();
  const bucket = getBucketForVisibility(input.visibility);
  const res = await client.send(
    new GetObjectCommand({ Bucket: bucket, Key: safeKey }),
  );
  const bytes = await res.Body?.transformToByteArray();
  if (!bytes) {
    throw new Error("Object not found.");
  }
  return { bytes, contentType: res.ContentType };
}

export async function verifyAndPromoteAttachment(input: {
  storageKey: string;
  purpose: UploadPurpose;
}): Promise<string> {
  const safeKey = assertSafeKey(input.storageKey);
  const policy = UPLOAD_POLICIES[input.purpose];
  const expectedQuarantinePrefix = `private/quarantine/${input.purpose}/`;
  if (!safeKey.startsWith(expectedQuarantinePrefix)) {
    throw new Error("Invalid upload key prefix.");
  }

  const ext = path.extname(safeKey).toLowerCase();
  if (!policy.allowedExtensions.includes(ext)) {
    throw new Error("Disallowed file extension.");
  }

  const finalKey = safeKey.replace(
    `private/quarantine/${input.purpose}/`,
    `private/submissions/${input.purpose}/`,
  );

  if (isS3StorageConfigured()) {
    const client = getS3Client();
    const bucket = getBucketForVisibility("private");

    const head = await client.send(
      new HeadObjectCommand({ Bucket: bucket, Key: safeKey }),
    );
    const size = head.ContentLength ?? 0;
    if (size <= 0 || size > policy.maxBytes) {
      await client
        .send(new DeleteObjectCommand({ Bucket: bucket, Key: safeKey }))
        .catch(() => {});
      throw new Error("Uploaded file exceeds size constraints.");
    }

    const headerRes = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: safeKey,
        Range: "bytes=0-63",
      }),
    );
    const headerBytes = await headerRes.Body?.transformToByteArray();
    const signature = detectFileSignature(headerBytes ?? new Uint8Array());
    if (!doesSignatureMatchExtension(signature, ext)) {
      await client
        .send(new DeleteObjectCommand({ Bucket: bucket, Key: safeKey }))
        .catch(() => {});
      throw new Error("Uploaded file signature failed security verification.");
    }

    await client.send(
      new CopyObjectCommand({
        Bucket: bucket,
        CopySource: `${bucket}/${safeKey}`,
        Key: finalKey,
      }),
    );
    await client.send(
      new DeleteObjectCommand({ Bucket: bucket, Key: safeKey }),
    );
    return finalKey;
  }

  if (isLocalDevStorageFallbackActive()) {
    const srcPath = path.resolve(LOCAL_UPLOAD_ROOT, safeKey);
    const dstPath = path.resolve(LOCAL_UPLOAD_ROOT, finalKey);
    const fileStats = await stat(srcPath);
    if (fileStats.size <= 0 || fileStats.size > policy.maxBytes) {
      await unlink(srcPath).catch(() => {});
      throw new Error("Uploaded file exceeds size constraints.");
    }
    const content = await readFile(srcPath);
    const signature = detectFileSignature(content.subarray(0, 64));
    if (!doesSignatureMatchExtension(signature, ext)) {
      await unlink(srcPath).catch(() => {});
      throw new Error("Uploaded file signature failed security verification.");
    }
    await mkdir(path.dirname(dstPath), { recursive: true });
    await rename(srcPath, dstPath);
    return finalKey;
  }

  throw new Error("Object storage is unavailable.");
}

export async function createPrivateDownloadUrl(input: {
  storageKey: string;
  fileName: string;
}): Promise<{
  url: string;
  mode: "s3-redirect" | "s3-stream" | "local-dev";
}> {
  const safeKey = assertSafeKey(input.storageKey);
  if (!safeKey.startsWith("private/")) {
    throw new Error("Forbidden storage key.");
  }

  const safeName = sanitizeDisplayFileName(input.fileName);

  if (isS3StorageConfigured()) {
    const cfg = getStorageConfig();
    if (cfg.isNeonStorage) {
      // Neon Object Storage ignores response-content-disposition on presigned GETs,
      // so stream through the authenticated route handler with explicit download headers.
      return { url: safeKey, mode: "s3-stream" };
    }

    const client = getS3Client();
    const bucket = getBucketForVisibility("private");
    const url = await getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: bucket,
        Key: safeKey,
        ResponseContentDisposition: `attachment; filename="${safeName}"`,
      }),
      { expiresIn: 60 },
    );
    return { url, mode: "s3-redirect" };
  }

  if (isLocalDevStorageFallbackActive()) {
    return { url: safeKey, mode: "local-dev" };
  }

  throw new Error("Object storage is not configured.");
}

export async function deleteStorageObject(rawKey: string | null | undefined): Promise<void> {
  if (!rawKey) return;
  let safeKey: string;
  try {
    safeKey = assertSafeKey(rawKey);
  } catch {
    return;
  }

  if (isS3StorageConfigured()) {
    const client = getS3Client();
    const visibility = safeKey.startsWith("public/") ? "public" : "private";
    const bucket = getBucketForVisibility(visibility);
    await client
      .send(new DeleteObjectCommand({ Bucket: bucket, Key: safeKey }))
      .catch(() => {});
    return;
  }

  if (isLocalDevStorageFallbackActive()) {
    const fullPath = path.resolve(LOCAL_UPLOAD_ROOT, safeKey);
    if (fullPath.startsWith(LOCAL_UPLOAD_ROOT)) {
      await unlink(fullPath).catch(() => {});
    }
  }
}
