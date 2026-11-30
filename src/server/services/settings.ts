import "server-only";
import {
  type BusinessContactConfig,
  DEFAULT_CONTACT_CONFIG,
  sanitizeWhatsAppGroupUrl,
} from "@/lib/constants/contact";
import { prisma } from "@/lib/db/prisma";
import { normalizeWhatsAppNumber } from "@/lib/whatsapp/builder";

export interface FullSiteSettings extends BusinessContactConfig {
  adminNotificationEmail: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  collaborationOpenNote: string;
  retentionDays: number;
}

const DEFAULT_FULL_SETTINGS: FullSiteSettings = {
  ...DEFAULT_CONTACT_CONFIG,
  adminNotificationEmail:
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "sightline.in@gmail.com",
  defaultSeoTitle: "SightLine Solutions — Empowering Student Innovation",
  defaultSeoDescription:
    "Technical guidance and student project development across AI/ML, Data Science, Computer Vision, Web & Mobile Software, Cyber Security, IoT, Embedded Systems, and ECE.",
  collaborationOpenNote:
    "We welcome open collaboration profiles from student developers, embedded engineers, mentors, and technical writers. Submitting a profile does not imply a guaranteed paid vacancy.",
  retentionDays: 365,
};

function formatIndianDisplay(digits: string): string {
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits}`;
  }
  return `+${digits}`;
}

export async function getSiteSettings(): Promise<FullSiteSettings> {
  if (!process.env.DATABASE_URL?.trim()) {
    return DEFAULT_FULL_SETTINGS;
  }

  try {
    const rows = await prisma.siteSetting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value]));

    const callRaw =
      map.get("call_phone") || DEFAULT_FULL_SETTINGS.callPhoneHref.replace("tel:", "");
    const callDigits = normalizeWhatsAppNumber(callRaw);

    const wa1Digits = normalizeWhatsAppNumber(
      map.get("whatsapp_primary") || DEFAULT_FULL_SETTINGS.whatsappPrimaryDigits,
    );
    const wa2Digits = normalizeWhatsAppNumber(
      map.get("whatsapp_secondary") ||
        DEFAULT_FULL_SETTINGS.whatsappSecondaryDigits,
    );

    const email = map.get("contact_email")?.trim() || DEFAULT_FULL_SETTINGS.email;
    const instagramUrl =
      map.get("instagram_url")?.trim() || DEFAULT_FULL_SETTINGS.instagramUrl;
    const groupUrl = sanitizeWhatsAppGroupUrl(
      map.get("whatsapp_group_url") ?? process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL,
    );

    const retentionRaw = Number.parseInt(map.get("retention_days") ?? "365", 10);
    const retentionDays =
      Number.isFinite(retentionRaw) && retentionRaw >= 30 && retentionRaw <= 1825
        ? retentionRaw
        : 365;

    return {
      brandName: DEFAULT_FULL_SETTINGS.brandName,
      tagline: DEFAULT_FULL_SETTINGS.tagline,
      motto: DEFAULT_FULL_SETTINGS.motto,
      email,
      callPhoneDisplay: formatIndianDisplay(callDigits),
      callPhoneHref: `tel:+${callDigits}`,
      whatsappPrimaryDigits: wa1Digits,
      whatsappPrimaryDisplay: formatIndianDisplay(wa1Digits),
      whatsappSecondaryDigits: wa2Digits,
      whatsappSecondaryDisplay: formatIndianDisplay(wa2Digits),
      instagramHandle: DEFAULT_FULL_SETTINGS.instagramHandle,
      instagramUrl,
      whatsappGroupUrl: groupUrl,
      adminNotificationEmail:
        map.get("admin_notification_email")?.trim() ||
        DEFAULT_FULL_SETTINGS.adminNotificationEmail,
      defaultSeoTitle:
        map.get("default_seo_title")?.trim() ||
        DEFAULT_FULL_SETTINGS.defaultSeoTitle,
      defaultSeoDescription:
        map.get("default_seo_description")?.trim() ||
        DEFAULT_FULL_SETTINGS.defaultSeoDescription,
      collaborationOpenNote:
        map.get("collaboration_open_note")?.trim() ||
        DEFAULT_FULL_SETTINGS.collaborationOpenNote,
      retentionDays,
    };
  } catch (error) {
    console.error("[settings] Falling back to env defaults:", error);
    return DEFAULT_FULL_SETTINGS;
  }
}

export async function getRetentionExpiryDate(): Promise<Date> {
  const settings = await getSiteSettings();
  return new Date(Date.now() + settings.retentionDays * 24 * 60 * 60 * 1000);
}
