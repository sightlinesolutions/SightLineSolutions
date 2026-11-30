import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { sendAdminOtpEmail } from "@/lib/email/resend";
import { getRequiredAuthSecret, getSiteUrl } from "@/lib/env";
import {
  computeTrustedDeviceExpiry,
  generateSixDigitOtp,
  hashOtpCode,
  OTP_EXPIRY_MINUTES,
  OTP_MAX_ATTEMPTS,
  signChallengeCookieValue,
  TRUSTED_DEVICE_TTL_SECONDS,
  verifyChallengeCookieValue,
  verifyOtpCodeHash,
} from "./otp-crypto";
import { getRequestMetadata } from "./session";

function getHttpsProdFlag(): boolean {
  return (
    process.env.NODE_ENV === "production" && getSiteUrl().startsWith("https://")
  );
}

export function getTrustedDeviceCookieName(): string {
  return getHttpsProdFlag()
    ? "__Host-sightline_admin_trusted"
    : "sightline_admin_trusted";
}

function getChallengeCookieName(purpose: "LOGIN_2FA" | "PASSWORD_RESET"): string {
  const isHttps = getHttpsProdFlag();
  if (purpose === "LOGIN_2FA") {
    return isHttps ? "__Host-sightline_otp_login" : "sightline_otp_login";
  }
  return isHttps ? "__Host-sightline_otp_reset" : "sightline_otp_reset";
}

function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export async function hasValidTrustedDevice(
  adminUserId: string,
): Promise<boolean> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(getTrustedDeviceCookieName())?.value;
  if (!rawToken || rawToken.length < 20) {
    return false;
  }

  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const device = await prisma.adminTrustedDevice.findUnique({
    where: { tokenHash },
  });

  if (
    !device ||
    device.adminUserId !== adminUserId ||
    device.revokedAt !== null ||
    device.expiresAt <= now
  ) {
    return false;
  }

  await prisma.adminTrustedDevice
    .update({
      where: { id: device.id },
      data: { lastUsedAt: now },
    })
    .catch(() => {});

  return true;
}

export async function issueTrustedDeviceCookie(
  adminUserId: string,
): Promise<void> {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);
  const expiresAt = computeTrustedDeviceExpiry();
  const meta = await getRequestMetadata();

  await prisma.adminTrustedDevice.create({
    data: {
      adminUserId,
      tokenHash,
      userAgent: meta.userAgent,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(getTrustedDeviceCookieName(), rawToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: getHttpsProdFlag(),
    maxAge: TRUSTED_DEVICE_TTL_SECONDS,
  });
}

export async function revokeAllTrustedDevices(
  adminUserId: string,
): Promise<void> {
  await prisma.adminTrustedDevice
    .updateMany({
      where: { adminUserId, revokedAt: null },
      data: { revokedAt: new Date() },
    })
    .catch(() => {});

  const cookieStore = await cookies();
  cookieStore.delete(getTrustedDeviceCookieName());
}

export async function createAndSendOtpChallenge(input: {
  adminUserId: string;
  email: string;
  purpose: "LOGIN_2FA" | "PASSWORD_RESET";
  trustRequested?: boolean;
}): Promise<{ ok: true; challengeId: string } | { ok: false; error: string }> {
  const secret = getRequiredAuthSecret();
  const challengeId = `otp_${randomBytes(16).toString("hex")}`;
  const otp = generateSixDigitOtp();
  const codeHash = hashOtpCode(challengeId, otp, secret);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  const meta = await getRequestMetadata();

  await prisma.$transaction([
    prisma.adminOtpChallenge.updateMany({
      where: {
        adminUserId: input.adminUserId,
        purpose: input.purpose,
        consumedAt: null,
      },
      data: { consumedAt: new Date() },
    }),
    prisma.adminOtpChallenge.create({
      data: {
        id: challengeId,
        adminUserId: input.adminUserId,
        purpose: input.purpose,
        codeHash,
        expiresAt,
        trustRequested: Boolean(input.trustRequested),
        ipHash: meta.ipHash,
      },
    }),
  ]);

  const emailResult = await sendAdminOtpEmail({
    to: input.email,
    otpCode: otp,
    purpose: input.purpose,
    expiresMinutes: OTP_EXPIRY_MINUTES,
  });

  if (!emailResult.sent) {
    await prisma.adminOtpChallenge
      .update({
        where: { id: challengeId },
        data: { consumedAt: new Date() },
      })
      .catch(() => {});
    return {
      ok: false,
      error:
        emailResult.reason ||
        "Unable to send verification email. Check Brevo email configuration.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    getChallengeCookieName(input.purpose),
    signChallengeCookieValue(challengeId, input.purpose, secret),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: getHttpsProdFlag(),
      maxAge: OTP_EXPIRY_MINUTES * 60,
    },
  );

  return { ok: true, challengeId };
}

export async function getActiveChallenge(
  purpose: "LOGIN_2FA" | "PASSWORD_RESET",
) {
  const cookieStore = await cookies();
  const raw = cookieStore.get(getChallengeCookieName(purpose))?.value;
  const verified = verifyChallengeCookieValue(
    raw,
    purpose,
    getRequiredAuthSecret(),
  );
  if (!verified) {
    return null;
  }

  const challenge = await prisma.adminOtpChallenge.findUnique({
    where: { id: verified.challengeId },
    include: {
      adminUser: {
        select: {
          id: true,
          email: true,
          mustChangePassword: true,
        },
      },
    },
  });

  if (
    !challenge ||
    challenge.purpose !== purpose ||
    challenge.consumedAt !== null ||
    challenge.expiresAt <= new Date() ||
    challenge.attempts >= OTP_MAX_ATTEMPTS
  ) {
    return null;
  }

  return challenge;
}

export async function clearChallengeCookie(
  purpose: "LOGIN_2FA" | "PASSWORD_RESET",
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(getChallengeCookieName(purpose));
}

export async function verifyPendingOtpChallenge(input: {
  purpose: "LOGIN_2FA" | "PASSWORD_RESET";
  code: string;
}): Promise<
  | {
      ok: true;
      challengeId: string;
      adminUserId: string;
      email: string;
      mustChangePassword: boolean;
      trustRequested: boolean;
    }
  | { ok: false; error: string; locked?: boolean }
> {
  const challenge = await getActiveChallenge(input.purpose);
  if (!challenge) {
    return {
      ok: false,
      error:
        "Verification session expired or unavailable. Please request a new code.",
      locked: true,
    };
  }

  const secret = getRequiredAuthSecret();
  const matches = verifyOtpCodeHash(
    challenge.id,
    input.code,
    challenge.codeHash,
    secret,
  );

  if (!matches) {
    const nextAttempts = challenge.attempts + 1;
    const locked = nextAttempts >= OTP_MAX_ATTEMPTS;
    await prisma.adminOtpChallenge.update({
      where: { id: challenge.id },
      data: {
        attempts: nextAttempts,
        ...(locked ? { consumedAt: new Date() } : {}),
      },
    });
    if (locked) {
      await clearChallengeCookie(input.purpose);
    }
    return {
      ok: false,
      error: locked
        ? "Too many invalid codes. Please start again to receive a fresh code."
        : "Invalid verification code. Please check your email and try again.",
      locked,
    };
  }

  await prisma.adminOtpChallenge.update({
    where: { id: challenge.id },
    data: { consumedAt: new Date() },
  });

  return {
    ok: true,
    challengeId: challenge.id,
    adminUserId: challenge.adminUser.id,
    email: challenge.adminUser.email,
    mustChangePassword: challenge.adminUser.mustChangePassword,
    trustRequested: challenge.trustRequested,
  };
}
