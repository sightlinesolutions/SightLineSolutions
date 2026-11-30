import { z } from "zod";

export const safePhoneSchema = z
  .string()
  .trim()
  .min(8, "Enter a valid mobile / WhatsApp number.")
  .max(20, "Phone number is too long.")
  .regex(
    /^[+\d][\d\s()-]{6,19}$/,
    "Enter digits with optional country code (e.g., +91 9188430145).",
  );

export const optionalEmailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(160)
  .optional()
  .or(z.literal(""));

export const optionalUrlSchema = z
  .string()
  .trim()
  .max(300)
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid http:// or https:// URL." },
  )
  .optional()
  .or(z.literal(""));

export const attachmentMetaSchema = z
  .object({
    key: z.string().trim().min(1).max(300),
    name: z.string().trim().min(1).max(200),
    mime: z.string().trim().min(1).max(120),
    size: z.number().int().positive().max(5 * 1024 * 1024),
  })
  .nullable()
  .optional();

export const antiSpamFieldsSchema = z.object({
  website: z.string().max(0, "Invalid submission.").optional(),
  formStartedAt: z.number().finite().optional(),
  turnstileToken: z.string().optional(),
});

export function normalizeNullableText(value: string | undefined | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}
