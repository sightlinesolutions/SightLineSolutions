import { NextResponse } from "next/server";
import { AdminAuthError, requireActiveAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db/prisma";
import {
  createPrivateDownloadUrl,
  readLocalPrivateFile,
  readS3ObjectBytes,
} from "@/lib/storage/s3";
import { sanitizeDisplayFileName } from "@/lib/storage/validation";
import { writeAuditLog } from "@/server/services/audit";

export async function GET(request: Request) {
  let admin;
  try {
    admin = await requireActiveAdmin();
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const id = searchParams.get("id");

  if (!id || !type) {
    return NextResponse.json({ error: "Missing type or id." }, { status: 400 });
  }

  let storageKey: string | null = null;
  let fileName = "attachment";
  let mime = "application/octet-stream";

  if (type === "enquiry") {
    const row = await prisma.projectEnquiry.findUnique({
      where: { id },
      select: { attachmentKey: true, attachmentName: true, attachmentMime: true },
    });
    storageKey = row?.attachmentKey ?? null;
    fileName = row?.attachmentName ?? "enquiry-attachment";
    mime = row?.attachmentMime ?? mime;
  } else if (type === "idea") {
    const row = await prisma.ideaSubmission.findUnique({
      where: { id },
      select: { attachmentKey: true, attachmentName: true, attachmentMime: true },
    });
    storageKey = row?.attachmentKey ?? null;
    fileName = row?.attachmentName ?? "idea-attachment";
    mime = row?.attachmentMime ?? mime;
  } else if (type === "application") {
    const row = await prisma.collaborationApplication.findUnique({
      where: { id },
      select: { resumeKey: true, resumeName: true, resumeMime: true },
    });
    storageKey = row?.resumeKey ?? null;
    fileName = row?.resumeName ?? "resume";
    mime = row?.resumeMime ?? mime;
  } else {
    return NextResponse.json({ error: "Invalid attachment type." }, { status: 400 });
  }

  if (!storageKey) {
    return NextResponse.json({ error: "Attachment not found." }, { status: 404 });
  }

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "ADMIN_FILE_DOWNLOAD",
    entityType: type,
    entityId: id,
  });

  const download = await createPrivateDownloadUrl({ storageKey, fileName });
  if (download.mode === "s3-redirect") {
    return NextResponse.redirect(download.url, 302);
  }

  const safeName = sanitizeDisplayFileName(fileName);
  const bytes =
    download.mode === "s3-stream"
      ? (await readS3ObjectBytes({ storageKey: download.url, visibility: "private" })).bytes
      : new Uint8Array(await readLocalPrivateFile(download.url));

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
