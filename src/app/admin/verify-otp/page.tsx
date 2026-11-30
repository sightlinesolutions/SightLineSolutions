import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { VerifyOtpForm } from "@/components/admin/verify-otp-form";
import { getActiveChallenge } from "@/lib/auth/otp";

export const metadata: Metadata = {
  title: "Verify Admin Login OTP",
  robots: { index: false, follow: false },
};

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(2, local.length - 2))}@${domain}`;
}

async function VerifyOtpGate() {
  if (!process.env.DATABASE_URL?.trim()) {
    redirect("/admin/login");
  }
  const challenge = await getActiveChallenge("LOGIN_2FA").catch(() => null);
  if (!challenge) {
    redirect("/admin/login");
  }

  return (
    <VerifyOtpForm
      maskedEmail={maskEmail(challenge.adminUser.email)}
      defaultTrustDevice={challenge.trustRequested}
    />
  );
}

export default function AdminVerifyOtpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 studio-grid-bg">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-md animate-pulse rounded-2xl border border-border bg-surface" />
        }
      >
        <VerifyOtpGate />
      </Suspense>
    </main>
  );
}
