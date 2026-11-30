"use server";

import { prisma } from "@/lib/db/prisma";
import { getRequestMetadata, hashClientIdentifier } from "@/lib/auth/session";
import { sendAdminNotificationEmail } from "@/lib/email/resend";
import { consumeRateLimit } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/rate-limit/turnstile";
import { generateReferenceCode } from "@/lib/reference";
import { verifyAndPromoteAttachment } from "@/lib/storage/s3";
import { normalizeNullableText } from "@/lib/validation/common";
import {
  collaborationApplicationSchema,
  ideaSubmissionSchema,
  portfolioRequestSchema,
  projectEnquirySchema,
} from "@/lib/validation/forms";
import {
  buildPortfolioRequestWhatsAppMessage,
  buildProjectEnquiryWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp/builder";
import {
  getRetentionExpiryDate,
  getSiteSettings,
} from "@/server/services/settings";

type FormSubmitResult =
  | {
      ok: true;
      referenceCode: string;
      whatsappUrl?: string;
      whatsappDisplay?: string;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string[]>;
    };

async function runAntiSpamChecks(input: {
  scope: string;
  website?: string;
  formStartedAt?: number;
  turnstileToken?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (input.website && input.website.length > 0) {
    return { ok: false, error: "Submission rejected." };
  }

  if (
    typeof input.formStartedAt === "number" &&
    Number.isFinite(input.formStartedAt) &&
    Date.now() - input.formStartedAt < 1200
  ) {
    return {
      ok: false,
      error: "Please take a moment to review your details before submitting.",
    };
  }

  const meta = await getRequestMetadata();
  const rate = await consumeRateLimit({
    key: `${input.scope}:${hashClientIdentifier(meta.ipHash)}`,
    limit: 8,
    windowSeconds: 15 * 60,
  });

  if (!rate.allowed) {
    return {
      ok: false,
      error: "Too many submissions from your connection. Please wait a few minutes.",
    };
  }

  const turnstile = await verifyTurnstileToken({ token: input.turnstileToken });
  if (!turnstile.ok) {
    return { ok: false, error: turnstile.error ?? "Verification failed." };
  }

  return { ok: true };
}

export async function submitProjectEnquiryAction(
  rawInput: unknown,
): Promise<FormSubmitResult> {
  const parsed = projectEnquirySchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const spam = await runAntiSpamChecks({
    scope: "enquiry",
    website: data.website,
    formStartedAt: data.formStartedAt,
    turnstileToken: data.turnstileToken,
  });
  if (!spam.ok) {
    return { ok: false, error: spam.error };
  }

  let finalAttachmentKey: string | null = null;
  if (data.attachment) {
    try {
      finalAttachmentKey = await verifyAndPromoteAttachment({
        storageKey: data.attachment.key,
        purpose: "enquiry-attachment",
      });
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Uploaded attachment failed validation.",
      };
    }
  }

  const referenceCode = generateReferenceCode("ENQ");
  const [retentionExpiresAt, settings] = await Promise.all([
    getRetentionExpiryDate(),
    getSiteSettings(),
  ]);

  await prisma.projectEnquiry.create({
    data: {
      referenceCode,
      name: data.name,
      phone: data.phone,
      email: normalizeNullableText(data.email),
      institution: normalizeNullableText(data.institution),
      domain: data.domain,
      projectType: data.projectType,
      technologies: normalizeNullableText(data.technologies),
      title: data.title,
      description: data.description,
      budgetRange: normalizeNullableText(data.budgetRange),
      deadline: normalizeNullableText(data.deadline),
      attachmentKey: finalAttachmentKey,
      attachmentName: data.attachment?.name ?? null,
      attachmentMime: data.attachment?.mime ?? null,
      attachmentSize: data.attachment?.size ?? null,
      consentAccepted: true,
      consentAcceptedAt: new Date(),
      retentionExpiresAt,
    },
  });

  await sendAdminNotificationEmail({
    subject: `[SightLine] New Project Enquiry ${referenceCode}: ${data.title}`,
    heading: "New Project Enquiry Received",
    referenceCode,
    toOverride: settings.adminNotificationEmail,
    summaryLines: [
      { label: "Name", value: data.name },
      { label: "Phone / WhatsApp", value: data.phone },
      { label: "Email", value: data.email || "Not provided" },
      { label: "Domain", value: data.domain },
      { label: "Project Type", value: data.projectType },
      { label: "Title", value: data.title },
      { label: "Timeline", value: data.deadline || "Not specified" },
    ],
  });

  const message = buildProjectEnquiryWhatsAppMessage({
    referenceCode,
    name: data.name,
    domain: data.domain,
    projectType: data.projectType,
    title: data.title,
    technologies: data.technologies,
    deadline: data.deadline,
  });

  const whatsappUrl = buildWhatsAppUrl(settings.whatsappPrimaryDigits, message);

  return {
    ok: true,
    referenceCode,
    whatsappUrl,
    whatsappDisplay: settings.whatsappPrimaryDisplay,
  };
}

export async function submitPortfolioRequestAction(
  rawInput: unknown,
): Promise<FormSubmitResult> {
  const parsed = portfolioRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const spam = await runAntiSpamChecks({
    scope: "portfolio-req",
    website: data.website,
    formStartedAt: data.formStartedAt,
    turnstileToken: data.turnstileToken,
  });
  if (!spam.ok) {
    return { ok: false, error: spam.error };
  }

  const project = await prisma.portfolioProject.findFirst({
    where: { id: data.portfolioProjectId, status: "PUBLISHED" },
    select: { id: true, title: true },
  });

  if (!project) {
    return {
      ok: false,
      error: "The selected portfolio project is unavailable.",
    };
  }

  const referenceCode = generateReferenceCode("REQ");
  const [retentionExpiresAt, settings] = await Promise.all([
    getRetentionExpiryDate(),
    getSiteSettings(),
  ]);

  await prisma.portfolioRequest.create({
    data: {
      referenceCode,
      portfolioProjectId: project.id,
      projectTitleSnapshot: project.title,
      name: data.name,
      phone: data.phone,
      email: normalizeNullableText(data.email),
      intendedUse: data.intendedUse,
      modifications: normalizeNullableText(data.modifications),
      preferredContact: data.preferredContact,
      notes: normalizeNullableText(data.notes),
      consentAccepted: true,
      consentAcceptedAt: new Date(),
      retentionExpiresAt,
    },
  });

  await sendAdminNotificationEmail({
    subject: `[SightLine] Portfolio Request ${referenceCode}: ${project.title}`,
    heading: "New Portfolio Project Request",
    referenceCode,
    toOverride: settings.adminNotificationEmail,
    summaryLines: [
      { label: "Project", value: project.title },
      { label: "Name", value: data.name },
      { label: "Phone / WhatsApp", value: data.phone },
      { label: "Preferred Contact", value: data.preferredContact },
      { label: "Intended Use", value: data.intendedUse },
    ],
  });

  const message = buildPortfolioRequestWhatsAppMessage({
    referenceCode,
    name: data.name,
    projectTitle: project.title,
    intendedUse: data.intendedUse,
  });

  return {
    ok: true,
    referenceCode,
    whatsappUrl: buildWhatsAppUrl(settings.whatsappPrimaryDigits, message),
    whatsappDisplay: settings.whatsappPrimaryDisplay,
  };
}

export async function submitIdeaAction(
  rawInput: unknown,
): Promise<FormSubmitResult> {
  const parsed = ideaSubmissionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const spam = await runAntiSpamChecks({
    scope: "idea",
    website: data.website,
    formStartedAt: data.formStartedAt,
    turnstileToken: data.turnstileToken,
  });
  if (!spam.ok) {
    return { ok: false, error: spam.error };
  }

  let finalAttachmentKey: string | null = null;
  if (data.attachment) {
    try {
      finalAttachmentKey = await verifyAndPromoteAttachment({
        storageKey: data.attachment.key,
        purpose: "idea-attachment",
      });
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Uploaded attachment failed validation.",
      };
    }
  }

  const referenceCode = generateReferenceCode("IDA");
  const [retentionExpiresAt, settings] = await Promise.all([
    getRetentionExpiryDate(),
    getSiteSettings(),
  ]);

  await prisma.ideaSubmission.create({
    data: {
      referenceCode,
      name: data.name,
      email: normalizeNullableText(data.email),
      phone: normalizeNullableText(data.phone),
      title: data.title,
      domain: data.domain,
      problem: data.problem,
      proposedSolution: data.proposedSolution,
      technologies: normalizeNullableText(data.technologies),
      intendedImpact: data.intendedImpact,
      attachmentKey: finalAttachmentKey,
      attachmentName: data.attachment?.name ?? null,
      attachmentMime: data.attachment?.mime ?? null,
      attachmentSize: data.attachment?.size ?? null,
      consentAccepted: true,
      consentAcceptedAt: new Date(),
      retentionExpiresAt,
    },
  });

  await sendAdminNotificationEmail({
    subject: `[SightLine] New Idea Submission ${referenceCode}: ${data.title}`,
    heading: "New Student / Innovation Idea Submitted",
    referenceCode,
    toOverride: settings.adminNotificationEmail,
    summaryLines: [
      { label: "Submitter", value: data.name },
      { label: "Email", value: data.email || "Not provided" },
      { label: "Phone", value: data.phone || "Not provided" },
      { label: "Domain", value: data.domain },
      { label: "Title", value: data.title },
    ],
  });

  return { ok: true, referenceCode };
}

export async function submitCollaborationApplicationAction(
  rawInput: unknown,
): Promise<FormSubmitResult> {
  const parsed = collaborationApplicationSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const spam = await runAntiSpamChecks({
    scope: "work-with-us",
    website: data.website,
    formStartedAt: data.formStartedAt,
    turnstileToken: data.turnstileToken,
  });
  if (!spam.ok) {
    return { ok: false, error: spam.error };
  }

  let finalResumeKey: string | null = null;
  if (data.resume) {
    try {
      finalResumeKey = await verifyAndPromoteAttachment({
        storageKey: data.resume.key,
        purpose: "application-resume",
      });
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Uploaded resume failed validation.",
      };
    }
  }

  const referenceCode = generateReferenceCode("WRK");
  const [retentionExpiresAt, settings] = await Promise.all([
    getRetentionExpiryDate(),
    getSiteSettings(),
  ]);

  await prisma.collaborationApplication.create({
    data: {
      referenceCode,
      name: data.name,
      email: data.email,
      phone: normalizeNullableText(data.phone),
      interestArea: data.interestArea,
      skills: data.skills,
      portfolioUrl: normalizeNullableText(data.portfolioUrl),
      availability: data.availability,
      message: data.message,
      resumeKey: finalResumeKey,
      resumeName: data.resume?.name ?? null,
      resumeMime: data.resume?.mime ?? null,
      resumeSize: data.resume?.size ?? null,
      consentAccepted: true,
      consentAcceptedAt: new Date(),
      retentionExpiresAt,
    },
  });

  await sendAdminNotificationEmail({
    subject: `[SightLine] Collaboration Profile ${referenceCode}: ${data.name}`,
    heading: "New Work With Us Submission",
    referenceCode,
    toOverride: settings.adminNotificationEmail,
    summaryLines: [
      { label: "Applicant", value: data.name },
      { label: "Email", value: data.email },
      { label: "Interest Area", value: data.interestArea },
      { label: "Availability", value: data.availability },
    ],
  });

  return { ok: true, referenceCode };
}
