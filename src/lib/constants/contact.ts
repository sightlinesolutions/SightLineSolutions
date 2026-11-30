export interface BusinessContactConfig {
  brandName: string;
  tagline: string;
  motto: string;
  email: string;
  callPhoneDisplay: string;
  callPhoneHref: string;
  whatsappPrimaryDigits: string;
  whatsappPrimaryDisplay: string;
  whatsappSecondaryDigits: string;
  whatsappSecondaryDisplay: string;
  instagramHandle: string;
  instagramUrl: string;
  whatsappGroupUrl: string | null;
}

function sanitizeDigits(value: string | undefined, fallback: string): string {
  const digits = (value ?? "").replace(/\D/g, "");
  return digits.length >= 10 ? digits : fallback;
}

function formatIndianDisplay(digits: string): string {
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits}`;
  }
  return `+${digits}`;
}

export function sanitizeWhatsAppGroupUrl(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || trimmed.includes("SET_OFFICIAL_INVITE_URL")) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" &&
      (parsed.hostname === "chat.whatsapp.com" ||
        parsed.hostname === "whatsapp.com" ||
        parsed.hostname.endsWith(".whatsapp.com"))
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const DEFAULT_CONTACT_CONFIG: BusinessContactConfig = (() => {
  const callDigits = sanitizeDigits(
    process.env.NEXT_PUBLIC_CALL_PHONE,
    "918086587478",
  );
  const normalizedCallDigits =
    callDigits.length === 10 ? `91${callDigits}` : callDigits;
  const wa1Digits = sanitizeDigits(
    process.env.NEXT_PUBLIC_WHATSAPP_PRIMARY,
    "919188430145",
  );
  const normalizedWa1 = wa1Digits.length === 10 ? `91${wa1Digits}` : wa1Digits;
  const wa2Digits = sanitizeDigits(
    process.env.NEXT_PUBLIC_WHATSAPP_SECONDARY,
    "919495181656",
  );
  const normalizedWa2 = wa2Digits.length === 10 ? `91${wa2Digits}` : wa2Digits;

  const email =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "sightline.in@gmail.com";
  const instagramUrl =
    process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
    "https://www.instagram.com/sightline.in/";

  return {
    brandName: "SightLine Solutions",
    tagline: "Empowering Student Innovation",
    motto: "Learn. Build. Innovate.",
    email,
    callPhoneDisplay: formatIndianDisplay(normalizedCallDigits),
    callPhoneHref: `tel:+${normalizedCallDigits}`,
    whatsappPrimaryDigits: normalizedWa1,
    whatsappPrimaryDisplay: formatIndianDisplay(normalizedWa1),
    whatsappSecondaryDigits: normalizedWa2,
    whatsappSecondaryDisplay: formatIndianDisplay(normalizedWa2),
    instagramHandle: "@sightline.in",
    instagramUrl,
    whatsappGroupUrl: sanitizeWhatsAppGroupUrl(
      process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL,
    ),
  };
})();
