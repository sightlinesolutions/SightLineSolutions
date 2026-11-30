"use client";

import { Lock, Loader2 } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { SightLineLogo } from "@/components/brand/sightline-logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminLoginAction, type AuthActionState } from "@/server/actions/admin-auth";

const INITIAL_STATE: AuthActionState = {};

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(
    adminLoginAction,
    INITIAL_STATE,
  );
  const [trustDevice, setTrustDevice] = useState(false);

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
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Admin Access</span>
        </div>
        <h1 className="mt-2 font-heading text-2xl font-bold text-foreground">
          Sign in to SightLine Admin
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Protected with two-factor email OTP verification. Authorized personnel
          only.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="admin-email">Email Address</Label>
          <Input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="sightline.in@gmail.com"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="admin-password">Password</Label>
            <Link
              href="/admin/forgot-password"
              className="text-xs font-medium text-primary underline underline-offset-2"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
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
            — skip the email OTP step on this browser for the next 15 days.
          </span>
        </label>

        {state.error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            {state.error}
          </div>
        ) : null}

        <Button type="submit" className="w-full" size="lg" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Verifying Credentials...</span>
            </>
          ) : (
            <span>Continue</span>
          )}
        </Button>
      </form>

      <div className="border-t border-border pt-4 text-center text-xs text-foreground-muted">
        <Link href="/" className="hover:text-primary">
          Return to Public Website
        </Link>
      </div>
    </div>
  );
}
