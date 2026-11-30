import { z } from "zod";
import {
  antiSpamFieldsSchema,
  attachmentMetaSchema,
  optionalEmailSchema,
  optionalUrlSchema,
  safePhoneSchema,
} from "./common";

export const projectTypeEnum = z.enum([
  "MINI",
  "MAIN_FINAL_YEAR",
  "IEEE",
  "RESEARCH",
  "OTHER",
]);

export const preferredContactEnum = z.enum(["WHATSAPP", "PHONE", "EMAIL"]);

export const interestAreaEnum = z.enum([
  "INTERNSHIP",
  "FREELANCE",
  "MENTORSHIP",
  "PARTNERSHIP",
  "COLLABORATION",
]);

export const projectEnquirySchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
    phone: safePhoneSchema,
    email: optionalEmailSchema,
    institution: z.string().trim().max(160).optional().or(z.literal("")),
    domain: z.string().trim().min(2, "Select or specify your branch / domain.").max(120),
    projectType: projectTypeEnum,
    technologies: z.string().trim().max(300).optional().or(z.literal("")),
    title: z
      .string()
      .trim()
      .min(3, "Enter a brief project title or topic.")
      .max(180),
    description: z
      .string()
      .trim()
      .min(15, "Describe your requirements in at least 15 characters.")
      .max(4000),
    budgetRange: z.string().trim().max(80).optional().or(z.literal("")),
    deadline: z.string().trim().max(80).optional().or(z.literal("")),
    attachment: attachmentMetaSchema,
    consentAccepted: z.literal(true, {
      error: "Please agree to be contacted regarding your enquiry.",
    }),
  })
  .merge(antiSpamFieldsSchema);

export type ProjectEnquiryInput = z.infer<typeof projectEnquirySchema>;

export const portfolioRequestSchema = z
  .object({
    portfolioProjectId: z.string().trim().min(1, "Please select a portfolio project."),
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
    phone: safePhoneSchema,
    email: optionalEmailSchema,
    intendedUse: z
      .string()
      .trim()
      .min(10, "Describe how you plan to use or adapt this project.")
      .max(2000),
    modifications: z.string().trim().max(2000).optional().or(z.literal("")),
    preferredContact: preferredContactEnum,
    notes: z.string().trim().max(1500).optional().or(z.literal("")),
    consentAccepted: z.literal(true, {
      error: "Please agree to be contacted regarding this project request.",
    }),
  })
  .merge(antiSpamFieldsSchema);

export type PortfolioRequestInput = z.infer<typeof portfolioRequestSchema>;

export const ideaSubmissionSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
    email: optionalEmailSchema,
    phone: safePhoneSchema.optional().or(z.literal("")),
    title: z.string().trim().min(3, "Idea title is required.").max(180),
    domain: z.string().trim().min(2, "Select or specify the domain.").max(120),
    problem: z
      .string()
      .trim()
      .min(15, "Describe the problem statement (min 15 characters).")
      .max(3000),
    proposedSolution: z
      .string()
      .trim()
      .min(15, "Describe your proposed solution (min 15 characters).")
      .max(3500),
    technologies: z.string().trim().max(300).optional().or(z.literal("")),
    intendedImpact: z
      .string()
      .trim()
      .min(10, "Explain the intended users or impact.")
      .max(2000),
    attachment: attachmentMetaSchema,
    consentAccepted: z.literal(true, {
      error: "Please acknowledge the terms and consent to review.",
    }),
  })
  .merge(antiSpamFieldsSchema)
  .refine((data) => Boolean(data.email?.trim() || data.phone?.trim()), {
    message: "Provide at least an email address or a phone/WhatsApp number.",
    path: ["email"],
  });

export type IdeaSubmissionInput = z.infer<typeof ideaSubmissionSchema>;

export const collaborationApplicationSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
    email: z.string().trim().email("Enter a valid email address.").max(160),
    phone: safePhoneSchema.optional().or(z.literal("")),
    interestArea: interestAreaEnum,
    skills: z
      .string()
      .trim()
      .min(5, "List your core technical skills or experience.")
      .max(1500),
    portfolioUrl: optionalUrlSchema,
    availability: z
      .string()
      .trim()
      .min(2, "Mention your weekly availability or timeline.")
      .max(200),
    message: z
      .string()
      .trim()
      .min(15, "Tell us briefly how you would like to collaborate.")
      .max(3000),
    resume: attachmentMetaSchema,
    consentAccepted: z.literal(true, {
      error: "Please consent to us reviewing your collaboration profile.",
    }),
  })
  .merge(antiSpamFieldsSchema);

export type CollaborationApplicationInput = z.infer<
  typeof collaborationApplicationSchema
>;
