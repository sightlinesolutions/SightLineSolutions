"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db/prisma";
import { deleteStorageObject } from "@/lib/storage/s3";
import {
  applicationStatusEnum,
  enquiryStatusEnum,
  ideaStatusEnum,
  portfolioRequestStatusEnum,
} from "@/lib/validation/admin";
import { normalizeNullableText } from "@/lib/validation/common";
import { writeAuditLog } from "@/server/services/audit";

const notesSchema = z.string().trim().max(4000).optional().or(z.literal(""));

export async function updateEnquiryInboxAction(input: {
  id: string;
  status: string;
  adminNotes?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const status = enquiryStatusEnum.safeParse(input.status);
  const notes = notesSchema.safeParse(input.adminNotes ?? "");
  if (!status.success || !notes.success) {
    return { ok: false, error: "Invalid status or notes." };
  }

  await prisma.projectEnquiry.update({
    where: { id: input.id },
    data: {
      status: status.data,
      adminNotes: normalizeNullableText(notes.data),
    },
  });

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "ENQUIRY_UPDATED",
    entityType: "ProjectEnquiry",
    entityId: input.id,
    metadata: { status: status.data },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  return { ok: true };
}

export async function deleteEnquiryAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const record = await prisma.projectEnquiry.findUnique({
    where: { id },
    select: { id: true, referenceCode: true, attachmentKey: true },
  });
  if (!record) return { ok: false, error: "Record not found." };

  await prisma.projectEnquiry.delete({ where: { id } });
  await deleteStorageObject(record.attachmentKey);

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "ENQUIRY_PURGED",
    entityType: "ProjectEnquiry",
    entityId: id,
    metadata: { referenceCode: record.referenceCode },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  return { ok: true };
}

export async function updatePortfolioRequestInboxAction(input: {
  id: string;
  status: string;
  adminNotes?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const status = portfolioRequestStatusEnum.safeParse(input.status);
  const notes = notesSchema.safeParse(input.adminNotes ?? "");
  if (!status.success || !notes.success) {
    return { ok: false, error: "Invalid status or notes." };
  }

  await prisma.portfolioRequest.update({
    where: { id: input.id },
    data: {
      status: status.data,
      adminNotes: normalizeNullableText(notes.data),
    },
  });

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "PORTFOLIO_REQUEST_UPDATED",
    entityType: "PortfolioRequest",
    entityId: input.id,
    metadata: { status: status.data },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/portfolio-requests");
  return { ok: true };
}

export async function deletePortfolioRequestAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const record = await prisma.portfolioRequest.findUnique({
    where: { id },
    select: { id: true, referenceCode: true },
  });
  if (!record) return { ok: false, error: "Record not found." };

  await prisma.portfolioRequest.delete({ where: { id } });

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "PORTFOLIO_REQUEST_PURGED",
    entityType: "PortfolioRequest",
    entityId: id,
    metadata: { referenceCode: record.referenceCode },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/portfolio-requests");
  return { ok: true };
}

export async function updateIdeaInboxAction(input: {
  id: string;
  status: string;
  adminNotes?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const status = ideaStatusEnum.safeParse(input.status);
  const notes = notesSchema.safeParse(input.adminNotes ?? "");
  if (!status.success || !notes.success) {
    return { ok: false, error: "Invalid status or notes." };
  }

  await prisma.ideaSubmission.update({
    where: { id: input.id },
    data: {
      status: status.data,
      adminNotes: normalizeNullableText(notes.data),
    },
  });

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "IDEA_UPDATED",
    entityType: "IdeaSubmission",
    entityId: input.id,
    metadata: { status: status.data },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/ideas");
  return { ok: true };
}

export async function deleteIdeaAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const record = await prisma.ideaSubmission.findUnique({
    where: { id },
    select: { id: true, referenceCode: true, attachmentKey: true },
  });
  if (!record) return { ok: false, error: "Record not found." };

  await prisma.ideaSubmission.delete({ where: { id } });
  await deleteStorageObject(record.attachmentKey);

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "IDEA_PURGED",
    entityType: "IdeaSubmission",
    entityId: id,
    metadata: { referenceCode: record.referenceCode },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/ideas");
  return { ok: true };
}

export async function updateApplicationInboxAction(input: {
  id: string;
  status: string;
  adminNotes?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const status = applicationStatusEnum.safeParse(input.status);
  const notes = notesSchema.safeParse(input.adminNotes ?? "");
  if (!status.success || !notes.success) {
    return { ok: false, error: "Invalid status or notes." };
  }

  await prisma.collaborationApplication.update({
    where: { id: input.id },
    data: {
      status: status.data,
      adminNotes: normalizeNullableText(notes.data),
    },
  });

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "APPLICATION_UPDATED",
    entityType: "CollaborationApplication",
    entityId: input.id,
    metadata: { status: status.data },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  return { ok: true };
}

export async function deleteApplicationAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const record = await prisma.collaborationApplication.findUnique({
    where: { id },
    select: { id: true, referenceCode: true, resumeKey: true },
  });
  if (!record) return { ok: false, error: "Record not found." };

  await prisma.collaborationApplication.delete({ where: { id } });
  await deleteStorageObject(record.resumeKey);

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "APPLICATION_PURGED",
    entityType: "CollaborationApplication",
    entityId: id,
    metadata: { referenceCode: record.referenceCode },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  return { ok: true };
}
