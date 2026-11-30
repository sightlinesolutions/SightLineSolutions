import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getAuthenticatedAdmin } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

async function LoginGate() {
  if (process.env.DATABASE_URL?.trim()) {
    const existing = await getAuthenticatedAdmin().catch(() => null);
    if (existing) {
      redirect(existing.mustChangePassword ? "/admin/change-password" : "/admin");
    }
  }
  return <AdminLoginForm />;
}

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 studio-grid-bg">
      <Suspense
        fallback={
          <div className="h-[480px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface" />
        }
      >
        <LoginGate />
      </Suspense>
    </main>
  );
}
