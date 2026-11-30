import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import type { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getRequiredAuthSecret, getSiteUrl } from "@/lib/env";

const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours
const SLIDING_REFRESH_THRESHOLD_MS = 4 * 60 * 60 * 1000;

export interface AuthenticatedAdmin {
  sessionId: string;
  userId: string;
  email: string;
  role: AdminRole;
  mustChangePassword: boolean;
}

export function getSessionCookieName(): string {
  const isHttpsProd =
    process.env.NODE_ENV === "production" && getSiteUrl().startsWith("https://");
  return isHttpsProd ? "__Host-sightline_admin_session" : "sightline_admin_session";
}

function hashSessionToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export function hashClientIdentifier(rawValue: string): string {
  return createHmac("sha256", getRequiredAuthSecret())
    .update(rawValue)
    .digest("hex")
    .slice(0, 32);
}

export async function getRequestMetadata(): Promise<{
  ipHash: string;
  userAgent: string;
}> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const realIp = headerStore.get("x-real-ip");
  const ip = forwarded?.split(",")[0]?.trim() || realIp?.trim() || "unknown";
  const userAgent = (headerStore.get("user-agent") ?? "unknown").slice(0, 240);
  return {
    ipHash: hashClientIdentifier(ip),
    userAgent,
  };
}

export async function createAdminSession(adminUserId: string): Promise<void> {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  const meta = await getRequestMetadata();

  await prisma.adminSession.create({
    data: {
      adminUserId,
      tokenHash,
      expiresAt,
      ipHash: meta.ipHash,
      userAgent: meta.userAgent,
    },
  });

  const cookieStore = await cookies();
  const isHttpsProd =
    process.env.NODE_ENV === "production" && getSiteUrl().startsWith("https://");

  cookieStore.set(getSessionCookieName(), rawToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttpsProd,
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(getSessionCookieName())?.value;
  if (!rawToken || rawToken.length < 20) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash },
    include: {
      adminUser: {
        select: {
          id: true,
          email: true,
          role: true,
          mustChangePassword: true,
        },
      },
    },
  });

  if (!session || session.revokedAt !== null || session.expiresAt <= now) {
    return null;
  }

  // Opportunistic sliding session extension when under threshold
  const remainingMs = session.expiresAt.getTime() - now.getTime();
  if (remainingMs < SLIDING_REFRESH_THRESHOLD_MS) {
    const newExpiry = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
    await prisma.adminSession
      .update({
        where: { id: session.id },
        data: { expiresAt: newExpiry, lastSeenAt: now },
      })
      .catch(() => {});
  }

  return {
    sessionId: session.id,
    userId: session.adminUser.id,
    email: session.adminUser.email,
    role: session.adminUser.role,
    mustChangePassword: session.adminUser.mustChangePassword,
  };
}

export async function revokeCurrentAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const cookieName = getSessionCookieName();
  const rawToken = cookieStore.get(cookieName)?.value;

  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    await prisma.adminSession
      .updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      })
      .catch(() => {});
  }

  cookieStore.delete(cookieName);
}

export async function revokeAllOtherAdminSessions(
  adminUserId: string,
  keepSessionId?: string,
): Promise<void> {
  await prisma.adminSession.updateMany({
    where: {
      adminUserId,
      revokedAt: null,
      ...(keepSessionId ? { id: { not: keepSessionId } } : {}),
    },
    data: { revokedAt: new Date() },
  });
}
