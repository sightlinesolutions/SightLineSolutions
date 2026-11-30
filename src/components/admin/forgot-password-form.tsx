"use client";

import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { SightLineLogo } from "@/components/brand/sightline-logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type ForgotPasswordState,
  requestForgotPasswordOtpAction,
  resetPasswordWithOtpAction,
} from "@/server/actions/admin-auth";

const INITIAL_STATE: ForgotPasswordState = { step: "request" };

export function ForgotPasswordForm() {
  const [requestState, requestAction, requesting] = useActionState(
    requestForgotPasswordOtpAction,
    INITIAL_STATE,
  );
  const [resetState, resetAction, resetting] = useActionState(
    resetPasswordWithOtpAction,
    { step: "verify" },
  );

  const activeStep =
    resetState.step === "done"
      ? "done"
      : resetState.step === "request" && resetState.error
        ? "request"
        : requestState.step;

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-md sm:p-8">
      <div className="flex items-center justify-between">
        <Link href="/">
          <SightLineLogo />
        </Link>
        <ThemeToggle />
      </div>

      {activeStep === "done" ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            <h1 className="font-heading text-xl font-bold text-foreground">
              Password Reset Successful
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-foreground-muted">
            {resetState.notice ||
              "Your admin password has been updated. All previous sessions and trusted devices have been revoked."}
          </p>
          <Button asChild className="w-full" size="lg">
            <Link href="/admin/login">Return to Admin Login</Link>
          </Button>
        </div>
      ) : activeStep === "request" ? (
        <>
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Password Recovery</span>
            </div>
            <h1 className="mt-2 font-heading text-2xl font-bold text-foreground">
              Forgot Admin Password
            </h1>
            <p className="mt-1.5 text-sm text-foreground-muted">
              Enter your registered admin email to receive a 6-digit reset OTP
              via Brevo.
            </p>
          </div>

          <form action={requestAction} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="forgot-email">Admin Email Address</Label>
              <Input
                id="forgot-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="sightline.in@gmail.com"
              />
            </div>

            {requestState.error || resetState.error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                {resetState.error || requestState.error}
              </div>
            ) : null}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={requesting}
            >
              {requesting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Sending Reset Code...</span>
                </>
              ) : (
                <span>Send Reset OTP</span>
              )}
            </Button>
          </form>
        </>
      ) : (
        <>
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Verify &amp; Reset</span>
            </div>
            <h1 className="mt-2 font-heading text-2xl font-bold text-foreground">
              Enter OTP &amp; New Password
            </h1>
            <p className="mt-1.5 text-sm text-foreground-muted">
              {requestState.notice}
            </p>
          </div>

          <form action={resetAction} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reset-otp">6-Digit OTP Code</Label>
              <Input
                id="reset-otp"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                placeholder="000000"
                className="text-center font-mono text-xl tracking-[0.35em]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reset-new-password">New Password</Label>
              <Input
                id="reset-new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                required
                placeholder="12+ chars, upper, lower, digit, symbol"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reset-confirm-password">
                Confirm New Password
              </Label>
              <Input
                id="reset-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
              />
            </div>

            {resetState.error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                {resetState.error}
              </div>
            ) : null}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={resetting}
            >
              {resetting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <span>Reset Password</span>
              )}
            </Button>
          </form>
        </>
      )}

      <div className="border-t border-border pt-4 text-center text-xs text-foreground-muted">
        <Link href="/admin/login" className="hover:text-primary">
          Back to Admin Sign In
        </Link>
      </div>
    </div>
  );
}
