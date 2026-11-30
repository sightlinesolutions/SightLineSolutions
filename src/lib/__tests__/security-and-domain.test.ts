import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  computeTrustedDeviceExpiry,
  generateSixDigitOtp,
  hashOtpCode,
  signChallengeCookieValue,
  verifyChallengeCookieValue,
  verifyOtpCodeHash,
} from "@/lib/auth/otp-crypto";
import { DEFAULT_CONTACT_CONFIG, sanitizeWhatsAppGroupUrl } from "@/lib/constants/contact";
import { ALLOWED_PROJECT_DOMAINS } from "@/lib/constants/services";
import { sanitizeCsvCell, serializeCsv } from "@/lib/csv";
import { generateReferenceCode } from "@/lib/reference";
import {
  detectFileSignature,
  doesSignatureMatchExtension,
  validateDeclaredUpload,
} from "@/lib/storage/validation";
import { projectEnquirySchema } from "@/lib/validation/forms";
import {
  buildProjectEnquiryWhatsAppMessage,
  buildWhatsAppUrl,
  normalizeWhatsAppNumber,
} from "@/lib/whatsapp/builder";

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "__tests__" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|css|md)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

describe("SightLine business contact & domain integrity", () => {
  it("uses updated calling, primary WhatsApp, secondary WhatsApp, email, and Instagram", () => {
    expect(DEFAULT_CONTACT_CONFIG.email).toBe("sightline.in@gmail.com");
    expect(DEFAULT_CONTACT_CONFIG.callPhoneHref).toBe("tel:+918086587478");
    expect(DEFAULT_CONTACT_CONFIG.whatsappPrimaryDigits).toBe("919188430145");
    expect(DEFAULT_CONTACT_CONFIG.whatsappSecondaryDigits).toBe("919495181656");
    expect(DEFAULT_CONTACT_CONFIG.instagramUrl).toBe(
      "https://www.instagram.com/sightline.in/",
    );
  });

  it("never contains any legacy netlify domain in source or env example", () => {
    const legacyPattern = /netlify\.app/i;
    const files = [
      ...collectSourceFiles(path.resolve(process.cwd(), "src")),
      path.resolve(process.cwd(), ".env.example"),
      path.resolve(process.cwd(), "prisma/seed.ts"),
    ];
    for (const filePath of files) {
      const content = readFileSync(filePath, "utf8");
      expect(content).not.toMatch(legacyPattern);
    }
  });

  it("does not advertise Civil or Mechanical project domains", () => {
    const joined = ALLOWED_PROJECT_DOMAINS.join(" ").toLowerCase();
    expect(joined).not.toContain("civil");
    expect(joined).not.toContain("mechanical");
  });
});

describe("WhatsApp handoff and reference codes", () => {
  it("normalizes Indian 10-digit numbers and encodes click-to-chat messages", () => {
    expect(normalizeWhatsAppNumber("9188430145")).toBe("919188430145");
    const msg = buildProjectEnquiryWhatsAppMessage({
      referenceCode: "SL-ENQ-2026-AB12CD",
      name: "Asha & Ravi",
      domain: "AI & Machine Learning",
      projectType: "MAIN_FINAL_YEAR",
      title: "Edge Vision + Alerting",
    });
    const url = buildWhatsAppUrl("9188430145", msg);
    expect(url.startsWith("https://wa.me/919188430145?text=")).toBe(true);
    expect(url).toContain(encodeURIComponent("SL-ENQ-2026-AB12CD"));
  });

  it("sanitizes WhatsApp community invite URLs strictly", () => {
    expect(sanitizeWhatsAppGroupUrl("SET_OFFICIAL_INVITE_URL")).toBeNull();
    expect(sanitizeWhatsAppGroupUrl("https://evil.example/group")).toBeNull();
    expect(
      sanitizeWhatsAppGroupUrl("https://chat.whatsapp.com/ABC123xyz"),
    ).toBe("https://chat.whatsapp.com/ABC123xyz");
  });

  it("generates non-sequential reference codes with proper prefixes", () => {
    const codes = new Set(
      Array.from({ length: 20 }, () => generateReferenceCode("ENQ")),
    );
    expect(codes.size).toBe(20);
    for (const code of codes) {
      expect(code).toMatch(/^SL-ENQ-\d{4}-[2-9A-HJ-NP-Z]{6}$/);
    }
  });
});

describe("Security helpers: CSV injection, upload allowlists, magic bytes, validation", () => {
  it("neutralizes spreadsheet formula prefixes in CSV cells", () => {
    expect(sanitizeCsvCell("=cmd|'/C calc'!A0")).toBe(`"'=cmd|'/C calc'!A0"`);
    expect(sanitizeCsvCell("+1+1")).toBe(`"'+1+1"`);
    expect(sanitizeCsvCell("-2+3")).toBe(`"'-2+3"`);
    expect(sanitizeCsvCell("@SUM(A1:A2)")).toBe(`"'@SUM(A1:A2)"`);
    const output = serializeCsv(["Name"], [["=HYPERLINK()"]]);
    expect(output).toContain(`"'=HYPERLINK()"`);
  });

  it("rejects disallowed upload extensions like svg/html/exe", () => {
    const svgRes = validateDeclaredUpload({
      purpose: "portfolio-image",
      fileName: "payload.svg",
      mimeType: "image/svg+xml",
      sizeBytes: 1024,
    });
    expect(svgRes.ok).toBe(false);

    const resumeImg = validateDeclaredUpload({
      purpose: "application-resume",
      fileName: "cv.png",
      mimeType: "image/png",
      sizeBytes: 2048,
    });
    expect(resumeImg.ok).toBe(false);
  });

  it("detects magic-byte signatures and rejects spoofed extensions", () => {
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const sig = detectFileSignature(pngBytes);
    expect(sig).toBe("png");
    expect(doesSignatureMatchExtension(sig, ".png")).toBe(true);
    expect(doesSignatureMatchExtension(sig, ".pdf")).toBe(false);

    const htmlBytes = new TextEncoder().encode("<script>alert(1)</script>");
    expect(detectFileSignature(htmlBytes)).toBe("unknown");
    expect(doesSignatureMatchExtension("unknown", ".png")).toBe(false);
  });

  it("enforces required consent and honeypot checks in project enquiry schema", () => {
    const missingConsent = projectEnquirySchema.safeParse({
      name: "Student",
      phone: "+91 9188430145",
      domain: "AI & Machine Learning",
      projectType: "MINI",
      title: "Test Project",
      description: "Detailed technical description with sufficient characters.",
      consentAccepted: false,
      website: "",
    });
    expect(missingConsent.success).toBe(false);

    const botHoneypot = projectEnquirySchema.safeParse({
      name: "Bot",
      phone: "+91 9188430145",
      domain: "AI & Machine Learning",
      projectType: "MINI",
      title: "Spam Project",
      description: "Detailed technical description with sufficient characters.",
      consentAccepted: true,
      website: "https://spam.example",
    });
    expect(botHoneypot.success).toBe(false);
  });
});

describe("Admin 2FA OTP & 15-day trusted device crypto", () => {
  const testSecret = "test-only-auth-secret-with-sufficient-length-32";

  it("generates 6-digit numeric OTPs and verifies constant-time HMAC hashes", () => {
    const otp = generateSixDigitOtp();
    expect(otp).toMatch(/^\d{6}$/);

    const hash = hashOtpCode("otp_abc123", otp, testSecret);
    expect(verifyOtpCodeHash("otp_abc123", otp, hash, testSecret)).toBe(true);
    expect(verifyOtpCodeHash("otp_abc123", "000001", hash, testSecret)).toBe(
      otp === "000001",
    );
    expect(verifyOtpCodeHash("otp_other", otp, hash, testSecret)).toBe(false);
    expect(verifyOtpCodeHash("otp_abc123", "abc123", hash, testSecret)).toBe(
      false,
    );
  });

  it("signs and verifies challenge cookies strictly by purpose", () => {
    const cookieVal = signChallengeCookieValue(
      "otp_xyz",
      "LOGIN_2FA",
      testSecret,
    );
    expect(
      verifyChallengeCookieValue(cookieVal, "LOGIN_2FA", testSecret),
    ).toEqual({ challengeId: "otp_xyz" });
    expect(
      verifyChallengeCookieValue(cookieVal, "PASSWORD_RESET", testSecret),
    ).toBeNull();
    expect(
      verifyChallengeCookieValue(`${cookieVal}tamper`, "LOGIN_2FA", testSecret),
    ).toBeNull();
  });

  it("computes trusted device expiry for exactly 15 days", () => {
    const now = new Date("2026-11-30T10:00:00.000Z");
    const expiry = computeTrustedDeviceExpiry(now);
    const diffDays = (expiry.getTime() - now.getTime()) / (24 * 60 * 60 * 1000);
    expect(diffDays).toBe(15);
  });
});
