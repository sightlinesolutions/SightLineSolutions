"use client";

import { KeyRound, Loader2, Save, ShieldOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { revokeTrustedDevicesAction } from "@/server/actions/admin-auth";
import { updateSiteSettingsAction } from "@/server/actions/admin-settings";

export function SiteSettingsForm({
  initial,
}: {
  initial: {
    contact_email: string;
    call_phone: string;
    whatsapp_primary: string;
    whatsapp_secondary: string;
    instagram_url: string;
    whatsapp_group_url: string;
    admin_notification_email: string;
    default_seo_title: string;
    default_seo_description: string;
    collaboration_open_note: string;
    retention_days: number;
  };
}) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await updateSiteSettingsAction(form);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMessage("Settings saved and public pages revalidated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 rounded-2xl border border-border bg-surface p-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="set-email">Public Contact Email</Label>
          <Input
            id="set-email"
            type="email"
            required
            value={form.contact_email}
            onChange={(e) =>
              setForm((p) => ({ ...p, contact_email: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-call">Calling Phone Number</Label>
          <Input
            id="set-call"
            required
            value={form.call_phone}
            onChange={(e) =>
              setForm((p) => ({ ...p, call_phone: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-wa1">WhatsApp Number 1 (Primary Handoff)</Label>
          <Input
            id="set-wa1"
            required
            value={form.whatsapp_primary}
            onChange={(e) =>
              setForm((p) => ({ ...p, whatsapp_primary: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-wa2">WhatsApp Number 2 (Secondary)</Label>
          <Input
            id="set-wa2"
            required
            value={form.whatsapp_secondary}
            onChange={(e) =>
              setForm((p) => ({ ...p, whatsapp_secondary: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-ig">Instagram Profile URL</Label>
          <Input
            id="set-ig"
            type="url"
            required
            value={form.instagram_url}
            onChange={(e) =>
              setForm((p) => ({ ...p, instagram_url: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-group">
            WhatsApp Community Invite URL (Optional)
          </Label>
          <Input
            id="set-group"
            type="url"
            placeholder="https://chat.whatsapp.com/..."
            value={form.whatsapp_group_url}
            onChange={(e) =>
              setForm((p) => ({ ...p, whatsapp_group_url: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-notif">Admin Notification Email</Label>
          <Input
            id="set-notif"
            type="email"
            required
            value={form.admin_notification_email}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                admin_notification_email: e.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-retention">Data Retention Period (Days)</Label>
          <Input
            id="set-retention"
            type="number"
            min={30}
            max={1825}
            required
            value={form.retention_days}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                retention_days: Number.parseInt(e.target.value || "365", 10),
              }))
            }
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="set-seo-title">Default SEO Title</Label>
          <Input
            id="set-seo-title"
            required
            value={form.default_seo_title}
            onChange={(e) =>
              setForm((p) => ({ ...p, default_seo_title: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="set-seo-desc">Default SEO Description</Label>
          <Textarea
            id="set-seo-desc"
            rows={2}
            required
            value={form.default_seo_description}
            onChange={(e) =>
              setForm((p) => ({ ...p, default_seo_description: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="set-collab">
            Work With Us Availability Banner Text
          </Label>
          <Textarea
            id="set-collab"
            rows={2}
            required
            value={form.collaboration_open_note}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                collaboration_open_note: e.target.value,
              }))
            }
          />
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      {message ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-success"
        >
          {message}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/change-password">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>Change Admin Password</span>
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={async () => {
              setMessage(null);
              setError(null);
              const res = await revokeTrustedDevicesAction();
              setMessage(res.message);
            }}
          >
            <ShieldOff className="h-4 w-4" aria-hidden="true" />
            <span>Revoke Trusted Devices</span>
          </Button>
        </div>

        <Button type="submit" size="lg" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Settings</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
