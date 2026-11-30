import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  DATABASE_URL: z.string().min(1).optional(),
  DIRECT_URL: z.string().min(1).optional(),
  AUTH_SECRET: z.string().min(16).optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_INITIAL_PASSWORD: z.string().optional(),
  STORAGE_ENDPOINT: z.string().optional(),
  AWS_ENDPOINT_URL_S3: z.string().optional(),
  STORAGE_REGION: z.string().optional(),
  AWS_REGION: z.string().optional(),
  STORAGE_BUCKET: z.string().optional(),
  STORAGE_PUBLIC_BUCKET: z.string().optional(),
  STORAGE_ACCESS_KEY_ID: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  STORAGE_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  STORAGE_PUBLIC_BASE_URL: z.string().optional(),
  STORAGE_FORCE_PATH_STYLE: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  BREVO_API_KEY: z.string().optional(),
  BREVO_SENDER_EMAIL: z.string().email().optional(),
  BREVO_SENDER_NAME: z.string().optional(),
  EMAIL_API_KEY: z.string().optional(),
  ADMIN_NOTIFICATION_EMAIL: z.string().email().optional(),
  EMAIL_FROM: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}

export function getRequiredDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is required to connect to PostgreSQL. Configure it in .env.local or your deployment environment.",
    );
  }
  return url;
}

export function getRequiredAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32 || secret.includes("REPLACE_WITH")) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "AUTH_SECRET must be a strong random string of at least 32 characters in production.",
      );
    }
    return secret && secret.length >= 16
      ? secret
      : "dev-only-insecure-fallback-secret-replace-for-prod";
  }
  return secret;
}

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }
  const platformUrl =
    process.env.URL?.trim() ||
    process.env.RENDER_EXTERNAL_URL?.trim() ||
    process.env.DEPLOY_PRIME_URL?.trim();
  if (platformUrl) {
    return platformUrl.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}

export function getStorageConfig() {
  const endpoint =
    process.env.STORAGE_ENDPOINT?.trim() ||
    process.env.AWS_ENDPOINT_URL_S3?.trim() ||
    undefined;
  const region =
    process.env.STORAGE_REGION?.trim() ||
    process.env.AWS_REGION?.trim() ||
    "auto";
  const bucket = process.env.STORAGE_BUCKET?.trim() || undefined;
  const publicBucket = process.env.STORAGE_PUBLIC_BUCKET?.trim() || undefined;
  const accessKeyId =
    process.env.STORAGE_ACCESS_KEY_ID?.trim() ||
    process.env.AWS_ACCESS_KEY_ID?.trim() ||
    undefined;
  const secretAccessKey =
    process.env.STORAGE_SECRET_ACCESS_KEY?.trim() ||
    process.env.AWS_SECRET_ACCESS_KEY?.trim() ||
    undefined;
  const publicBaseUrl =
    process.env.STORAGE_PUBLIC_BASE_URL?.trim().replace(/\/+$/, "") ||
    undefined;
  const isNeonStorage = Boolean(endpoint && endpoint.includes(".neon.tech"));
  const forcePathStyle =
    process.env.STORAGE_FORCE_PATH_STYLE === "true" || isNeonStorage;

  return {
    endpoint,
    region,
    bucket,
    publicBucket,
    accessKeyId,
    secretAccessKey,
    publicBaseUrl,
    isNeonStorage,
    forcePathStyle,
  };
}

export function isS3StorageConfigured(): boolean {
  const cfg = getStorageConfig();
  return Boolean(cfg.bucket && cfg.accessKeyId && cfg.secretAccessKey);
}

export function isBrevoConfigured(): boolean {
  return Boolean(
    process.env.BREVO_API_KEY?.trim() &&
      (process.env.BREVO_SENDER_EMAIL?.trim() ||
        process.env.EMAIL_FROM?.trim() ||
        process.env.ADMIN_EMAIL?.trim()),
  );
}

export function isEmailConfigured(): boolean {
  if (isBrevoConfigured()) {
    return true;
  }
  return Boolean(
    process.env.EMAIL_API_KEY?.trim() &&
      process.env.EMAIL_FROM?.trim() &&
      (process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
        process.env.ADMIN_EMAIL?.trim()),
  );
}

export function isTurnstileConfigured(): boolean {
  return Boolean(
    process.env.TURNSTILE_SECRET_KEY?.trim() &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim(),
  );
}
