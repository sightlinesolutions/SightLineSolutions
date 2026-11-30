import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  type AuthenticatedAdmin,
  getAuthenticatedAdmin,
} from "./session";

export class AdminAuthError extends Error {
  status: number;
  code: "UNAUTHENTICATED" | "PASSWORD_CHANGE_REQUIRED" | "FORBIDDEN" | "CSRF_REJECTED";

  constructor(
    code:
      | "UNAUTHENTICATED"
      | "PASSWORD_CHANGE_REQUIRED"
      | "FORBIDDEN"
      | "CSRF_REJECTED",
    message: string,
    status: number,
  ) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export async function requireAdminPage(options?: {
  allowPendingPasswordChange?: boolean;
}): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  if (admin.mustChangePassword && !options?.allowPendingPasswordChange) {
    redirect("/admin/change-password");
  }
  return admin;
}

export async function requireActiveAdmin(options?: {
  allowPendingPasswordChange?: boolean;
}): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    throw new AdminAuthError(
      "UNAUTHENTICATED",
      "Authentication required.",
      401,
    );
  }
  if (admin.mustChangePassword && !options?.allowPendingPasswordChange) {
    throw new AdminAuthError(
      "PASSWORD_CHANGE_REQUIRED",
      "You must rotate your initial password before performing admin actions.",
      403,
    );
  }
  return admin;
}

export async function assertSameOriginRequest(): Promise<void> {
  const headerStore = await headers();
  const origin = headerStore.get("origin");
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host");
  if (!origin) {
    return;
  }
  if (!host) {
    throw new AdminAuthError("CSRF_REJECTED", "Missing host header.", 403);
  }
  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.host !== host) {
      throw new AdminAuthError("CSRF_REJECTED", "Cross-origin request blocked.", 403);
    }
  } catch (error) {
    if (error instanceof AdminAuthError) throw error;
    throw new AdminAuthError("CSRF_REJECTED", "Invalid origin header.", 403);
  }
}
