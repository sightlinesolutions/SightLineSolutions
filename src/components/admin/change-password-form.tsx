"use client";

import { KeyRound, Loader2 } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type AuthActionState,
  adminLogoutAction,
  changeAdminPasswordAction,
} from "@/server/actions/admin-auth";

const INITIAL_STATE: AuthActionState = {};

export function ChangePasswordForm({
  mustChangePassword,
  email,
}: {
  mustChangePassword: boolean;
  email: string;
}) {
  const [state, formAction, pending] = useActionState(
    changeAdminPasswordAction,
    INITIAL_STATE,
  );

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-md sm:p-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Security Rotation</span>
        </div>
        <h1 className="mt-2 font-heading text-2xl font-bold text-foreground">
          {mustChangePassword
            ? "Rotate Initial Admin Password"
            : "Change Admin Password"}
        </h1>
        <p className="mt-1.5 text-sm text-foreground-muted">
          Signed in as <strong className="text-foreground">{email}</strong>.{" "}
          {mustChangePassword
            ? "For security, you must set a new strong password before accessing the dashboard. All other sessions will be revoked."
            : "Use at least 12 characters with uppercase, lowercase, number, and symbol."}
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="currentPassword">Current Password</Label>
          <Input
            id="currentPassword"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="newPassword">New Password</Label>
          <Input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
          />
        </div>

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
              <span>Updating Password...</span>
            </>
          ) : (
            <span>Update Password &amp; Continue</span>
          )}
        </Button>
      </form>

      <form action={adminLogoutAction} className="border-t border-border pt-4">
        <Button type="submit" variant="ghost" className="w-full" size="sm">
          Sign Out
        </Button>
      </form>
    </div>
  );
}
