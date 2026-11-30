import type { NextConfig } from "next";

function getStorageRemotePatterns(): Array<{
  protocol: "https" | "http";
  hostname: string;
  pathname: string;
}> {
  const candidates = [
    process.env.STORAGE_PUBLIC_BASE_URL?.trim(),
    process.env.STORAGE_ENDPOINT?.trim(),
    process.env.AWS_ENDPOINT_URL_S3?.trim(),
  ].filter(Boolean) as string[];

  const seen = new Set<string>();
  const patterns: Array<{
    protocol: "https" | "http";
    hostname: string;
    pathname: string;
  }> = [];

  for (const raw of candidates) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") continue;
      const key = `${parsed.protocol}//${parsed.hostname}`;
      if (seen.has(key)) continue;
      seen.add(key);
      patterns.push({
        protocol: parsed.protocol.replace(":", "") as "https" | "http",
        hostname: parsed.hostname,
        pathname: "/**",
      });
    } catch {
      // ignore invalid optional URL
    }
  }
  return patterns;
}

const storageOrigins = (() => {
  const candidates = [
    process.env.STORAGE_PUBLIC_BASE_URL?.trim(),
    process.env.STORAGE_ENDPOINT?.trim(),
    process.env.AWS_ENDPOINT_URL_S3?.trim(),
  ].filter(Boolean) as string[];

  const origins = new Set<string>();
  for (const raw of candidates) {
    try {
      origins.add(new URL(raw).origin);
    } catch {
      // ignore invalid optional URL
    }
  }
  return Array.from(origins).join(" ");
})();

function buildCspDirectives(isProd: boolean): string {
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(isProd ? [] : ["'unsafe-eval'"]),
    "https://challenges.cloudflare.com",
  ].join(" ");

  const connectSrc = [
    "'self'",
    ...(isProd ? [] : ["ws:", "wss:"]),
    "https://challenges.cloudflare.com",
    storageOrigins,
  ]
    .filter(Boolean)
    .join(" ");

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${storageOrigins} https:`.replace(/\s+/g, " ").trim(),
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "frame-src https://challenges.cloudflare.com",
  ].join("; ");
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  ...(process.env.NEXT_OUTPUT_STANDALONE === "true"
    ? { output: "standalone" as const }
    : {}),
  serverExternalPackages: ["@node-rs/argon2", "@prisma/client", "prisma", "pg"],
  images: {
    remotePatterns: getStorageRemotePatterns(),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const isProd = process.env.NODE_ENV === "production";
    const securityHeaders = [
      { key: "Content-Security-Policy", value: buildCspDirectives(isProd) },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
      ...(isProd
        ? [
            {
              key: "Strict-Transport-Security",
              value: "max-age=31536000; includeSubDomains",
            },
          ]
        : []),
    ];

    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
