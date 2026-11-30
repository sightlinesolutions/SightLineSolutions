import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

async function ProtectedGate({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return <AdminShell adminEmail={admin.email}>{children}</AdminShell>;
}

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-foreground-muted">
          Verifying admin session...
        </div>
      }
    >
      <ProtectedGate>{children}</ProtectedGate>
    </Suspense>
  );
}
