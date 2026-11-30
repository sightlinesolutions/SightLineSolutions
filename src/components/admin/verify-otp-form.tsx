"use client";

import { Loader2, MailCheck, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { SightLineLogo } from "@/components/brand/sightline-logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type AuthActionState,
  resendLoginOtpAction,
  verifyLoginOtpAction,
} from "@/server/actions/admin-auth";

const INITIAL_STATE: AuthActionState = {};

export function VerifyOtpForm({
  maskedEmail,
  defaultTrustDevice,
}: {
  maskedEmail: string;
  defaultTrustDevice: boolean;
}) {
  const [verifyState, verifyAction, verifying] = useActionState(
    verifyLoginOtpAction,
    INITIAL_STATE,
  );
  const [resendState, resendAction, resending] = useActionState(
    resendLoginOtpAction,
    INITIAL_STATE,
  );
  const [trustDevice, setTrustDevice] = useState(defaultTrustDevice);

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-md sm:p-8">
      <div className="flex items-center justify-between">
        <Link href="/">
          <SightLineLogo />
        </Link>
        <ThemeToggle />
      </div>

      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <MailCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Two-Factor Verification</span>
        </div>
        <h1 className="mt-2 font-heading text-2xl font-bold text-foreground">
          Enter 6-Digit Email OTP
        </h1>
        <p className="mt-1.5 text-sm text-foreground-muted">
          We sent a verification code to{" "}
          <strong className="text-foreground">{maskedEmail}</strong>. The code
          expires in 10 minutes.
        </p>
      </div>

      <form action={verifyAction} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="otp-code">Verification Code</Label>
          <Input
            id="otp-code"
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

        <input
          type="hidden"
          name="trustDevice"
          value={trustDevice ? "on" : "off"}
        />
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-foreground-muted">
          <Checkbox
            checked={trustDevice}
            onCheckedChange={(checked) => setTrustDevice(checked === true)}
            className="mt-0.5"
          />
          <span className="leading-snug">
            <strong className="font-medium text-foreground">
              Trust this device
            </strong>{" "}
            — skip email OTP for the next 15 days.
          </span>
        </label>

        {verifyState.error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            {verifyState.error}
          </div>
        ) : null}

        {resendState.error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            {resendState.error}
          </div>
        ) : null}

        {resendState.notice ? (
          <div
            role="status"
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-success"
          >
            {resendState.notice}
          </div>
        ) : null}

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={verifying || resending}
        >
          {verifying ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Verifying Code...</span>
            </>
          ) : (
            <span>Verify &amp; Sign In</span>
          )}
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs">
        <form action={resendAction}>
          <button
            type="submit"
            disabled={resending || verifying}
            className="inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-2 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{resending ? "Sending..." : "Resend OTP"}</span>
          </button>
        </form>

        <Link
          href="/admin/login"
          className="text-foreground-muted hover:text-foreground"
        >
          Back to Login
        </Link>
      </div>
    </div>
  );
}
