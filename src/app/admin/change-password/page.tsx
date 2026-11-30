import type { Metadata } from "next";
import { Suspense } from "react";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Change Admin Password",
  robots: { index: false, follow: false },
};

async function ChangePasswordGate() {
  const admin = await requireAdminPage({ allowPendingPasswordChange: true });
  return (
    <ChangePasswordForm
      mustChangePassword={admin.mustChangePassword}
      email={admin.email}
    />
  );
}

export default function AdminChangePasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface" />
        }
      >
        <ChangePasswordGate />
      </Suspense>
    </main>
  );
}
