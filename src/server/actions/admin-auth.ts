"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireActiveAdmin } from "@/lib/auth/guard";
import {
  clearChallengeCookie,
  createAndSendOtpChallenge,
  getActiveChallenge,
  hasValidTrustedDevice,
  issueTrustedDeviceCookie,
  revokeAllTrustedDevices,
  verifyPendingOtpChallenge,
} from "@/lib/auth/otp";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  createAdminSession,
  getAuthenticatedAdmin,
  getRequestMetadata,
  hashClientIdentifier,
  revokeAllOtherAdminSessions,
  revokeCurrentAdminSession,
} from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { clearRateLimit, consumeRateLimit } from "@/lib/rate-limit";
import {
  adminLoginSchema,
  adminOtpVerifySchema,
  changePasswordSchema,
  forgotPasswordRequestSchema,
  forgotPasswordResetSchema,
} from "@/lib/validation/admin";
import { writeAuditLog } from "@/server/services/audit";

export interface AuthActionState {
  error?: string;
  notice?: string;
}

export interface ForgotPasswordState {
  step: "request" | "verify" | "done";
  email?: string;
  error?: string;
  notice?: string;
}

export async function adminLoginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = adminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    trustDevice: formData.get("trustDevice") === "on",
  });

  if (!parsed.success) {
    return { error: "Invalid email or password." };
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  const meta = await getRequestMetadata();
  const ipRateKey = `login-ip:${meta.ipHash}`;
  const emailRateKey = `login-user:${hashClientIdentifier(email)}`;

  const [ipRate, emailRate] = await Promise.all([
    consumeRateLimit({ key: ipRateKey, limit: 10, windowSeconds: 15 * 60 }),
    consumeRateLimit({ key: emailRateKey, limit: 5, windowSeconds: 15 * 60 }),
  ]);

  if (!ipRate.allowed || !emailRate.allowed) {
    return {
      error: "Too many login attempts. Please wait 15 minutes and try again.",
    };
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const isValid = user
    ? await verifyPassword(user.passwordHash, password)
    : false;

  if (!user || !isValid) {
    return { error: "Invalid email or password." };
  }

  await clearRateLimit(emailRateKey);

  // Skip 2FA OTP if this browser holds a valid non-revoked 15-day trusted device token
  const isTrusted = await hasValidTrustedDevice(user.id);
  if (isTrusted) {
    await Promise.all([
      prisma.adminUser.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
      createAdminSession(user.id),
      writeAuditLog({
        adminUserId: user.id,
        action: "ADMIN_LOGIN_TRUSTED_DEVICE",
        entityType: "AdminUser",
        entityId: user.id,
      }),
    ]);

    if (user.mustChangePassword) {
      redirect("/admin/change-password");
    }
    redirect("/admin");
  }

  const otpRes = await createAndSendOtpChallenge({
    adminUserId: user.id,
    email: user.email,
    purpose: "LOGIN_2FA",
    trustRequested: parsed.data.trustDevice,
  });

  if (!otpRes.ok) {
    return { error: otpRes.error };
  }

  await writeAuditLog({
    adminUserId: user.id,
    action: "ADMIN_LOGIN_OTP_SENT",
    entityType: "AdminOtpChallenge",
    entityId: otpRes.challengeId,
    metadata: { trustRequested: parsed.data.trustDevice },
  });

  redirect("/admin/verify-otp");
}

export async function verifyLoginOtpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = adminOtpVerifySchema.safeParse({
    code: formData.get("code"),
    trustDevice: formData.get("trustDevice") === "on",
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message || "Enter a valid 6-digit code.",
    };
  }

  const result = await verifyPendingOtpChallenge({
    purpose: "LOGIN_2FA",
    code: parsed.data.code,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  const shouldTrustDevice = parsed.data.trustDevice || result.trustRequested;

  await Promise.all([
    prisma.adminUser.update({
      where: { id: result.adminUserId },
      data: { lastLoginAt: new Date() },
    }),
    createAdminSession(result.adminUserId),
    shouldTrustDevice
      ? issueTrustedDeviceCookie(result.adminUserId)
      : Promise.resolve(),
    clearChallengeCookie("LOGIN_2FA"),
    writeAuditLog({
      adminUserId: result.adminUserId,
      action: "ADMIN_LOGIN_OTP_VERIFIED",
      entityType: "AdminUser",
      entityId: result.adminUserId,
      metadata: { deviceTrusted15d: shouldTrustDevice },
    }),
  ]);

  if (result.mustChangePassword) {
    redirect("/admin/change-password");
  }
  redirect("/admin");
}

export async function resendLoginOtpAction(
  prevState: AuthActionState,
): Promise<AuthActionState> {
  void prevState;
  const current = await getActiveChallenge("LOGIN_2FA");
  if (!current) {
    redirect("/admin/login");
  }

  const meta = await getRequestMetadata();
  const cooldown = await consumeRateLimit({
    key: `otp-resend-cd:${meta.ipHash}`,
    limit: 1,
    windowSeconds: 45,
  });
  if (!cooldown.allowed) {
    return { error: "Please wait 45 seconds before requesting another code." };
  }

  const windowCap = await consumeRateLimit({
    key: `otp-resend-win:${meta.ipHash}`,
    limit: 5,
    windowSeconds: 15 * 60,
  });
  if (!windowCap.allowed) {
    return { error: "Too many verification code requests. Try again later." };
  }

  const sent = await createAndSendOtpChallenge({
    adminUserId: current.adminUser.id,
    email: current.adminUser.email,
    purpose: "LOGIN_2FA",
    trustRequested: current.trustRequested,
  });

  if (!sent.ok) {
    return { error: sent.error };
  }

  return { notice: "A fresh 6-digit verification code was sent to your email." };
}

export async function requestForgotPasswordOtpAction(
  _prevState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = forgotPasswordRequestSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return {
      step: "request",
      error: parsed.error.issues[0]?.message || "Enter a valid email address.",
    };
  }

  const email = parsed.data.email.toLowerCase();
  const meta = await getRequestMetadata();

  const rate = await consumeRateLimit({
    key: `forgot-pw:${meta.ipHash}`,
    limit: 5,
    windowSeconds: 15 * 60,
  });

  if (!rate.allowed) {
    return {
      step: "request",
      error: "Too many password reset requests. Please try again in 15 minutes.",
    };
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (user) {
    const sent = await createAndSendOtpChallenge({
      adminUserId: user.id,
      email: user.email,
      purpose: "PASSWORD_RESET",
      trustRequested: false,
    });
    if (!sent.ok) {
      return {
        step: "request",
        error: sent.error,
      };
    }

    await writeAuditLog({
      adminUserId: user.id,
      action: "ADMIN_PASSWORD_RESET_OTP_SENT",
      entityType: "AdminOtpChallenge",
      entityId: sent.challengeId,
    });
  }

  return {
    step: "verify",
    email,
    notice:
      "If an admin account exists for that email, a 6-digit verification code has been sent via Brevo.",
  };
}

export async function resetPasswordWithOtpAction(
  prevState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = forgotPasswordResetSchema.safeParse({
    code: formData.get("code"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      step: "verify",
      email: prevState.email,
      error:
        parsed.error.issues[0]?.message || "Please check all fields carefully.",
    };
  }

  const verified = await verifyPendingOtpChallenge({
    purpose: "PASSWORD_RESET",
    code: parsed.data.code,
  });

  if (!verified.ok) {
    return {
      step: verified.locked ? "request" : "verify",
      email: prevState.email,
      error: verified.error,
    };
  }

  const newHash = await hashPassword(parsed.data.newPassword);

  await prisma.$transaction([
    prisma.adminUser.update({
      where: { id: verified.adminUserId },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
        passwordChangedAt: new Date(),
      },
    }),
    prisma.adminSession.updateMany({
      where: { adminUserId: verified.adminUserId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await Promise.all([
    revokeAllTrustedDevices(verified.adminUserId),
    clearChallengeCookie("PASSWORD_RESET"),
    writeAuditLog({
      adminUserId: verified.adminUserId,
      action: "ADMIN_PASSWORD_RESET_WITH_OTP",
      entityType: "AdminUser",
      entityId: verified.adminUserId,
      metadata: { sessionsAndTrustedDevicesRevoked: true },
    }),
  ]);

  return {
    step: "done",
    notice:
      "Password reset complete. All previous sessions and trusted devices were revoked.",
  };
}

export async function changeAdminPasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const admin = await requireActiveAdmin({ allowPendingPasswordChange: true });

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message;
    return { error: firstIssue || "Please review password requirements." };
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: admin.userId },
  });
  if (!user) {
    return { error: "Admin account could not be verified." };
  }

  const matches = await verifyPassword(
    user.passwordHash,
    parsed.data.currentPassword,
  );
  if (!matches) {
    return { error: "Current password is incorrect." };
  }

  const newHash = await hashPassword(parsed.data.newPassword);

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      passwordHash: newHash,
      mustChangePassword: false,
      passwordChangedAt: new Date(),
    },
  });

  await Promise.all([
    revokeAllOtherAdminSessions(admin.userId, admin.sessionId),
    revokeAllTrustedDevices(admin.userId),
    writeAuditLog({
      adminUserId: admin.userId,
      action: "ADMIN_PASSWORD_CHANGED",
      entityType: "AdminUser",
      entityId: admin.userId,
      metadata: { trustedDevicesRevoked: true },
    }),
  ]);

  redirect("/admin");
}

export async function revokeTrustedDevicesAction(): Promise<{
  ok: true;
  message: string;
}> {
  const admin = await requireActiveAdmin();
  await revokeAllTrustedDevices(admin.userId);
  await writeAuditLog({
    adminUserId: admin.userId,
    action: "ADMIN_TRUSTED_DEVICES_REVOKED",
    entityType: "AdminUser",
    entityId: admin.userId,
  });
  revalidatePath("/admin/settings");
  return {
    ok: true,
    message:
      "All trusted devices were revoked. Next login will require email OTP verification.",
  };
}

export async function adminLogoutAction(): Promise<void> {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    await writeAuditLog({
      adminUserId: admin.userId,
      action: "ADMIN_LOGOUT",
      entityType: "AdminUser",
      entityId: admin.userId,
    });
  }
  await revokeCurrentAdminSession();
  redirect("/admin/login");
}
