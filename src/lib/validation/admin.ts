import { z } from "zod";
import { optionalUrlSchema, safePhoneSchema } from "./common";

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required.").max(200),
  trustDevice: z.boolean().optional().default(false),
});

export const adminOtpVerifySchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code from your email."),
  trustDevice: z.boolean().optional().default(false),
});

export const forgotPasswordRequestSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email address."),
});

export const forgotPasswordResetSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Enter the 6-digit verification code from your email."),
    newPassword: z
      .string()
      .min(12, "New password must be at least 12 characters.")
      .max(128)
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[0-9]/, "Include at least one number.")
      .regex(/[^A-Za-z0-9]/, "Include at least one symbol."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(12, "New password must be at least 12 characters.")
      .max(128)
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[0-9]/, "Include at least one number.")
      .regex(/[^A-Za-z0-9]/, "Include at least one symbol."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from the current password.",
    path: ["newPassword"],
  });

export const enquiryStatusEnum = z.enum([
  "NEW",
  "CONTACTED",
  "IN_DISCUSSION",
  "CONVERTED",
  "CLOSED",
]);

export const portfolioRequestStatusEnum = z.enum([
  "NEW",
  "CONTACTED",
  "IN_DISCUSSION",
  "CONVERTED",
  "CLOSED",
]);

export const ideaStatusEnum = z.enum([
  "NEW",
  "REVIEWING",
  "DISCUSSION",
  "ACCEPTED",
  "DECLINED",
]);

export const applicationStatusEnum = z.enum([
  "NEW",
  "REVIEWING",
  "CONTACTED",
  "ACCEPTED",
  "CLOSED",
]);

export const siteSettingsSchema = z.object({
  contact_email: z.string().trim().email(),
  call_phone: safePhoneSchema,
  whatsapp_primary: safePhoneSchema,
  whatsapp_secondary: safePhoneSchema,
  instagram_url: z.string().trim().url(),
  whatsapp_group_url: optionalUrlSchema,
  admin_notification_email: z.string().trim().email(),
  default_seo_title: z.string().trim().min(5).max(120),
  default_seo_description: z.string().trim().min(15).max(260),
  collaboration_open_note: z.string().trim().min(10).max(500),
  retention_days: z.coerce.number().int().min(30).max(1825),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
