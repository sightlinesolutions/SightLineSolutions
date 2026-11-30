import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/admin/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Admin Password",
  robots: { index: false, follow: false },
};

export default function AdminForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 studio-grid-bg">
      <ForgotPasswordForm />
    </main>
  );
}
