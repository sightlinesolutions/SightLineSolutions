import { NextResponse } from "next/server";
import { AdminAuthError, requireActiveAdmin } from "@/lib/auth/guard";
import { serializeCsv } from "@/lib/csv";
import { prisma } from "@/lib/db/prisma";
import { writeAuditLog } from "@/server/services/audit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ entity: string }> },
) {
  let admin;
  try {
    admin = await requireActiveAdmin();
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { entity } = await context.params;
  let csv = "";
  let fileName = "export.csv";

  if (entity === "enquiries") {
    const rows = await prisma.projectEnquiry.findMany({
      orderBy: { createdAt: "desc" },
    });
    csv = serializeCsv(
      [
        "Reference",
        "Name",
        "Phone",
        "Email",
        "Institution",
        "Domain",
        "Project Type",
        "Title",
        "Technologies",
        "Budget Range",
        "Deadline",
        "Status",
        "Created At",
      ],
      rows.map((r) => [
        r.referenceCode,
        r.name,
        r.phone,
        r.email ?? "",
        r.institution ?? "",
        r.domain,
        r.projectType,
        r.title,
        r.technologies ?? "",
        r.budgetRange ?? "",
        r.deadline ?? "",
        r.status,
        r.createdAt.toISOString(),
      ]),
    );
    fileName = "sightline-enquiries.csv";
  } else if (entity === "portfolio-requests") {
    const rows = await prisma.portfolioRequest.findMany({
      orderBy: { createdAt: "desc" },
    });
    csv = serializeCsv(
      [
        "Reference",
        "Project Title",
        "Name",
        "Phone",
        "Email",
        "Preferred Contact",
        "Intended Use",
        "Modifications",
        "Status",
        "Created At",
      ],
      rows.map((r) => [
        r.referenceCode,
        r.projectTitleSnapshot,
        r.name,
        r.phone,
        r.email ?? "",
        r.preferredContact,
        r.intendedUse,
        r.modifications ?? "",
        r.status,
        r.createdAt.toISOString(),
      ]),
    );
    fileName = "sightline-portfolio-requests.csv";
  } else if (entity === "ideas") {
    const rows = await prisma.ideaSubmission.findMany({
      orderBy: { createdAt: "desc" },
    });
    csv = serializeCsv(
      [
        "Reference",
        "Name",
        "Email",
        "Phone",
        "Title",
        "Domain",
        "Technologies",
        "Status",
        "Created At",
      ],
      rows.map((r) => [
        r.referenceCode,
        r.name,
        r.email ?? "",
        r.phone ?? "",
        r.title,
        r.domain,
        r.technologies ?? "",
        r.status,
        r.createdAt.toISOString(),
      ]),
    );
    fileName = "sightline-ideas.csv";
  } else if (entity === "applications") {
    const rows = await prisma.collaborationApplication.findMany({
      orderBy: { createdAt: "desc" },
    });
    csv = serializeCsv(
      [
        "Reference",
        "Name",
        "Email",
        "Phone",
        "Interest Area",
        "Skills",
        "Portfolio URL",
        "Availability",
        "Status",
        "Created At",
      ],
      rows.map((r) => [
        r.referenceCode,
        r.name,
        r.email,
        r.phone ?? "",
        r.interestArea,
        r.skills,
        r.portfolioUrl ?? "",
        r.availability,
        r.status,
        r.createdAt.toISOString(),
      ]),
    );
    fileName = "sightline-applications.csv";
  } else {
    return NextResponse.json({ error: "Unknown export entity." }, { status: 400 });
  }

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "ADMIN_CSV_EXPORT",
    entityType: entity,
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
