"use server";

import { revalidatePath } from "next/cache";
import { requireActiveAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db/prisma";
import { siteSettingsSchema } from "@/lib/validation/admin";
import { writeAuditLog } from "@/server/services/audit";

export async function updateSiteSettingsAction(
  rawInput: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();

  const parsed = siteSettingsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid site settings.",
    };
  }

  const entries: Array<[string, string]> = [
    ["contact_email", parsed.data.contact_email],
    ["call_phone", parsed.data.call_phone],
    ["whatsapp_primary", parsed.data.whatsapp_primary],
    ["whatsapp_secondary", parsed.data.whatsapp_secondary],
    ["instagram_url", parsed.data.instagram_url],
    ["whatsapp_group_url", parsed.data.whatsapp_group_url ?? ""],
    ["admin_notification_email", parsed.data.admin_notification_email],
    ["default_seo_title", parsed.data.default_seo_title],
    ["default_seo_description", parsed.data.default_seo_description],
    ["collaboration_open_note", parsed.data.collaboration_open_note],
    ["retention_days", String(parsed.data.retention_days)],
  ];

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.siteSetting.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      }),
    ),
  );

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "SITE_SETTINGS_UPDATED",
    entityType: "SiteSetting",
    metadata: { keys: entries.map(([k]) => k) },
  });

  revalidatePath("/", "layout");
  revalidatePath("/contact");
  revalidatePath("/work-with-us");
  revalidatePath("/privacy");
  revalidatePath("/admin/settings");

  return { ok: true };
}
