import path from "node:path";

export type UploadPurpose =
  | "portfolio-image"
  | "enquiry-attachment"
  | "idea-attachment"
  | "application-resume";

export interface UploadPolicy {
  maxBytes: number;
  allowedExtensions: readonly string[];
  allowedMimeTypes: readonly string[];
  visibility: "public" | "private";
}

export const UPLOAD_POLICIES: Record<UploadPurpose, UploadPolicy> = {
  "portfolio-image": {
    maxBytes: 5 * 1024 * 1024,
    allowedExtensions: [".png", ".jpg", ".jpeg", ".webp"],
    allowedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    visibility: "public",
  },
  "enquiry-attachment": {
    maxBytes: 5 * 1024 * 1024,
    allowedExtensions: [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".docx"],
    allowedMimeTypes: [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/webp",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    visibility: "private",
  },
  "idea-attachment": {
    maxBytes: 5 * 1024 * 1024,
    allowedExtensions: [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".docx"],
    allowedMimeTypes: [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/webp",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    visibility: "private",
  },
  "application-resume": {
    maxBytes: 5 * 1024 * 1024,
    allowedExtensions: [".pdf", ".docx"],
    allowedMimeTypes: [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    visibility: "private",
  },
};

export function validateDeclaredUpload(input: {
  purpose: UploadPurpose;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}): { ok: true; extension: string } | { ok: false; error: string } {
  const policy = UPLOAD_POLICIES[input.purpose];
  if (!policy) {
    return { ok: false, error: "Unsupported upload purpose." };
  }

  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0) {
    return { ok: false, error: "Uploaded file cannot be empty." };
  }
  if (input.sizeBytes > policy.maxBytes) {
    return {
      ok: false,
      error: `File exceeds the ${Math.round(policy.maxBytes / (1024 * 1024))} MB maximum size limit.`,
    };
  }

  const ext = path.extname(input.fileName.trim()).toLowerCase();
  if (!policy.allowedExtensions.includes(ext)) {
    return {
      ok: false,
      error: `File type ${ext || "unknown"} is not allowed. Allowed: ${policy.allowedExtensions.join(", ")}.`,
    };
  }

  const mime = input.mimeType.trim().toLowerCase();
  if (!policy.allowedMimeTypes.includes(mime)) {
    return {
      ok: false,
      error: "File MIME type does not match allowed formats.",
    };
  }

  return { ok: true, extension: ext };
}

export function sanitizeDisplayFileName(fileName: string): string {
  const base = path.basename(fileName.trim()).replace(/[^\w.\- ]+/g, "_");
  return base.slice(0, 140) || "attachment";
}

export function detectFileSignature(
  header: Uint8Array,
): "pdf" | "png" | "jpeg" | "webp" | "docx_zip" | "unknown" {
  if (header.length < 4) return "unknown";

  // %PDF-
  if (
    header.length >= 5 &&
    header[0] === 0x25 &&
    header[1] === 0x50 &&
    header[2] === 0x44 &&
    header[3] === 0x46 &&
    header[4] === 0x2d
  ) {
    return "pdf";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  ) {
    return "png";
  }

  // JPEG: FF D8 FF
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return "jpeg";
  }

  // WEBP: RIFF....WEBP
  if (
    header.length >= 12 &&
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50
  ) {
    return "webp";
  }

  // DOCX (OOXML ZIP): PK\x03\x04
  if (
    header[0] === 0x50 &&
    header[1] === 0x4b &&
    header[2] === 0x03 &&
    header[3] === 0x04
  ) {
    return "docx_zip";
  }

  return "unknown";
}

export function doesSignatureMatchExtension(
  signature: ReturnType<typeof detectFileSignature>,
  extension: string,
): boolean {
  const ext = extension.toLowerCase();
  switch (signature) {
    case "pdf":
      return ext === ".pdf";
    case "png":
      return ext === ".png";
    case "jpeg":
      return ext === ".jpg" || ext === ".jpeg";
    case "webp":
      return ext === ".webp";
    case "docx_zip":
      return ext === ".docx";
    default:
      return false;
  }
}
