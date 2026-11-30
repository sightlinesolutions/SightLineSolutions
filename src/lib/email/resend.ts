import "server-only";
import { Resend } from "resend";
import { isBrevoConfigured, isEmailConfigured } from "@/lib/env";

interface RawEmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

interface NotificationEmailPayload {
  subject: string;
  heading: string;
  referenceCode: string;
  summaryLines: Array<{ label: string; value: string }>;
  toOverride?: string | null;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendViaBrevo(
  msg: RawEmailMessage,
): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail =
    process.env.BREVO_SENDER_EMAIL?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    process.env.ADMIN_EMAIL?.trim();
  const senderName =
    process.env.BREVO_SENDER_NAME?.trim() || "SightLine";

  if (!apiKey || !senderEmail) {
    return { sent: false, reason: "Brevo sender or API key missing" };
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: msg.to }],
        subject: msg.subject,
        htmlContent: msg.html,
        textContent: msg.text,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error("[email] Brevo API error:", response.status, errorText);
      return { sent: false, reason: `Brevo returned HTTP ${response.status}` };
    }
    return { sent: true };
  } catch (error) {
    console.error("[email] Brevo request failed:", error);
    return { sent: false, reason: "Brevo request exception" };
  }
}

async function sendViaResend(
  msg: RawEmailMessage,
): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.EMAIL_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    return { sent: false, reason: "Resend not configured" };
  }

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from,
      to: msg.to,
      subject: msg.subject,
      text: msg.text,
      html: msg.html,
    });
    if (result.error) {
      console.error("[email] Resend error:", result.error.message);
      return { sent: false, reason: result.error.message };
    }
    return { sent: true };
  } catch (error) {
    console.error("[email] Resend exception:", error);
    return { sent: false, reason: "Exception sending email" };
  }
}

export async function sendTransactionalEmail(
  msg: RawEmailMessage,
): Promise<{ sent: boolean; reason?: string }> {
  if (isBrevoConfigured()) {
    return sendViaBrevo(msg);
  }
  if (isEmailConfigured()) {
    return sendViaResend(msg);
  }
  return { sent: false, reason: "No transactional email provider configured" };
}

export async function sendAdminOtpEmail(input: {
  to: string;
  otpCode: string;
  purpose: "LOGIN_2FA" | "PASSWORD_RESET";
  expiresMinutes: number;
}): Promise<{ sent: boolean; reason?: string }> {
  const isReset = input.purpose === "PASSWORD_RESET";
  const subject = isReset
    ? "SightLine Admin — Password Reset Verification Code"
    : "SightLine Admin — Two-Factor Login Code";
  const title = isReset
    ? "Reset Your Admin Password"
    : "Two-Factor Authentication Code";
  const intro = isReset
    ? "Use the 6-digit verification code below to reset your SightLine Solutions admin password."
    : "Enter the 6-digit verification code below to complete your sign-in to the SightLine Solutions Admin Portal.";

  return sendTransactionalEmail({
    to: input.to,
    subject,
    text: `${title}\n\n${intro}\n\nVerification Code: ${input.otpCode}\n\nThis code expires in ${input.expiresMinutes} minutes and can be used once.\nIf you did not request this, secure your account immediately.`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:540px;margin:0 auto;padding:24px;background:#F8FAFC;color:#0F172A;">
        <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:28px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#2563EB;">SightLine Solutions Security</p>
          <h2 style="margin:0 0 12px;font-size:20px;color:#0F172A;">${escapeHtml(title)}</h2>
          <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">${escapeHtml(intro)}</p>
          <div style="background:#F1F5F9;border:1px solid #CBD5E1;border-radius:10px;padding:18px;text-align:center;margin-bottom:20px;">
            <span style="font-family:monospace;font-size:32px;font-weight:700;letter-spacing:0.22em;color:#0F172A;">${escapeHtml(input.otpCode)}</span>
          </div>
          <p style="margin:0;font-size:12px;line-height:1.5;color:#64748B;">
            Expires in <strong>${input.expiresMinutes} minutes</strong> (single use). Never share this code with anyone.
          </p>
        </div>
      </div>
    `,
  });
}

export async function sendAdminNotificationEmail(
  payload: NotificationEmailPayload,
): Promise<{ sent: boolean; reason?: string }> {
  if (!isEmailConfigured()) {
    return { sent: false, reason: "Email provider not configured" };
  }

  const to =
    payload.toOverride?.trim() ||
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    process.env.ADMIN_EMAIL?.trim();

  if (!to) {
    return { sent: false, reason: "No admin notification recipient configured" };
  }

  const linesText = payload.summaryLines
    .map((item) => `${item.label}: ${item.value}`)
    .join("\n");

  const rowsHtml = payload.summaryLines
    .map(
      (item) =>
        `<tr><td style="padding:6px 12px;font-weight:600;color:#0F172A;border-bottom:1px solid #E2E8F0;">${escapeHtml(item.label)}</td><td style="padding:6px 12px;color:#334155;border-bottom:1px solid #E2E8F0;">${escapeHtml(item.value)}</td></tr>`,
    )
    .join("");

  return sendTransactionalEmail({
    to,
    subject: payload.subject,
    text: `${payload.heading}\nReference: ${payload.referenceCode}\n\n${linesText}\n\nReview in the SightLine Solutions Admin Portal.`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#F8FAFC;color:#0F172A;">
        <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:24px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#2563EB;">SightLine Solutions Admin Alert</p>
          <h2 style="margin:0 0 12px;font-size:20px;color:#0F172A;">${escapeHtml(payload.heading)}</h2>
          <p style="margin:0 0 16px;font-size:14px;color:#475569;">Reference: <strong>${escapeHtml(payload.referenceCode)}</strong></p>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">${rowsHtml}</table>
        </div>
      </div>
    `,
  });
}
