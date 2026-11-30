import { SiteSettingsForm } from "@/components/admin/settings-form";
import { requireAdminPage } from "@/lib/auth/guard";
import { getSiteSettings } from "@/server/services/settings";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Site &amp; Security Settings
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Manage public contact channels, official WhatsApp Community invite
          link, notification routing, retention window, and SEO defaults.
        </p>
      </div>

      <SiteSettingsForm
        initial={{
          contact_email: settings.email,
          call_phone: settings.callPhoneHref.replace("tel:", ""),
          whatsapp_primary: settings.whatsappPrimaryDigits,
          whatsapp_secondary: settings.whatsappSecondaryDigits,
          instagram_url: settings.instagramUrl,
          whatsapp_group_url: settings.whatsappGroupUrl ?? "",
          admin_notification_email: settings.adminNotificationEmail,
          default_seo_title: settings.defaultSeoTitle,
          default_seo_description: settings.defaultSeoDescription,
          collaboration_open_note: settings.collaborationOpenNote,
          retention_days: settings.retentionDays,
        }}
      />
    </div>
  );
}
