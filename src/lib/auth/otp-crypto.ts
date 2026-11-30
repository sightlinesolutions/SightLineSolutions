import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const TRUSTED_DEVICE_TTL_DAYS = 15;
export const TRUSTED_DEVICE_TTL_SECONDS = TRUSTED_DEVICE_TTL_DAYS * 24 * 60 * 60;
export const OTP_EXPIRY_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;

export function generateSixDigitOtp(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtpCode(
  challengeId: string,
  code: string,
  secret: string,
): string {
  return createHmac("sha256", secret)
    .update(`${challengeId}:${code.trim()}`)
    .digest("hex");
}

export function verifyOtpCodeHash(
  challengeId: string,
  candidateCode: string,
  expectedHash: string,
  secret: string,
): boolean {
  if (!/^\d{6}$/.test(candidateCode.trim())) {
    return false;
  }
  const actualHex = hashOtpCode(challengeId, candidateCode, secret);
  const actualBuf = Buffer.from(actualHex, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(actualBuf, expectedBuf);
}

export function signChallengeCookieValue(
  challengeId: string,
  purpose: "LOGIN_2FA" | "PASSWORD_RESET",
  secret: string,
): string {
  const payload = `${challengeId}.${purpose}`;
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyChallengeCookieValue(
  rawCookie: string | undefined,
  expectedPurpose: "LOGIN_2FA" | "PASSWORD_RESET",
  secret: string,
): { challengeId: string } | null {
  if (!rawCookie) return null;
  const parts = rawCookie.split(".");
  if (parts.length !== 3) return null;
  const [challengeId, purpose, sig] = parts;
  if (!challengeId || purpose !== expectedPurpose || !sig) return null;

  const expectedSig = createHmac("sha256", secret)
    .update(`${challengeId}.${purpose}`)
    .digest("base64url");
  const actualBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (actualBuf.length !== expectedBuf.length) return null;
  if (!timingSafeEqual(actualBuf, expectedBuf)) return null;

  return { challengeId };
}

export function computeTrustedDeviceExpiry(now = new Date()): Date {
  return new Date(now.getTime() + TRUSTED_DEVICE_TTL_SECONDS * 1000);
}
