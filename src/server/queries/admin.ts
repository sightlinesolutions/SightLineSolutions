import "server-only";
import type {
  ApplicationStatus,
  EnquiryStatus,
  IdeaStatus,
  PortfolioRequestStatus,
  PortfolioStatus,
  Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export async function getAdminDashboardMetrics() {
  const [
    publishedProjects,
    draftProjects,
    newEnquiries,
    pendingPortfolioRequests,
    unreviewedIdeas,
    newApplications,
    recentAuditLogs,
  ] = await Promise.all([
    prisma.portfolioProject.count({ where: { status: "PUBLISHED" } }),
    prisma.portfolioProject.count({ where: { status: "DRAFT" } }),
    prisma.projectEnquiry.count({ where: { status: "NEW" } }),
    prisma.portfolioRequest.count({ where: { status: "NEW" } }),
    prisma.ideaSubmission.count({ where: { status: "NEW" } }),
    prisma.collaborationApplication.count({ where: { status: "NEW" } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        adminUser: { select: { email: true } },
      },
    }),
  ]);

  return {
    publishedProjects,
    draftProjects,
    newEnquiries,
    pendingPortfolioRequests,
    unreviewedIdeas,
    newApplications,
    recentAuditLogs,
  };
}

export async function getAdminPortfolioList(input: {
  query?: string;
  status?: string;
  page?: number;
}) {
  const pageSize = 15;
  const page = Math.max(1, input.page ?? 1);
  const query = input.query?.trim();

  const validStatuses = new Set(["DRAFT", "PUBLISHED", "ARCHIVED"]);
  const where: Prisma.PortfolioProjectWhereInput = {
    ...(input.status && validStatuses.has(input.status)
      ? { status: input.status as PortfolioStatus }
      : {}),
    ...(query
      ? {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { slug: { contains: query, mode: "insensitive" } },
            { summary: { contains: query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [totalCount, items] = await Promise.all([
    prisma.portfolioProject.count({ where }),
    prisma.portfolioProject.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: { select: { id: true, name: true } },
        images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }], take: 1 },
        _count: { select: { requests: true } },
      },
    }),
  ]);

  return {
    items,
    totalCount,
    page,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

export async function getAdminPortfolioById(id: string) {
  return prisma.portfolioProject.findUnique({
    where: { id },
    include: {
      category: true,
      images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
      tags: { include: { tag: true } },
    },
  });
}

export async function getAdminCategoriesAndTags() {
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { projects: true } } },
    }),
    prisma.tag.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { projects: true } } },
    }),
  ]);
  return { categories, tags };
}

export async function getAdminEnquiries(input: {
  query?: string;
  status?: string;
  page?: number;
}) {
  const pageSize = 15;
  const page = Math.max(1, input.page ?? 1);
  const query = input.query?.trim();
  const valid = new Set([
    "NEW",
    "CONTACTED",
    "IN_DISCUSSION",
    "CONVERTED",
    "CLOSED",
  ]);
  const where: Prisma.ProjectEnquiryWhereInput = {
    ...(input.status && valid.has(input.status)
      ? { status: input.status as EnquiryStatus }
      : {}),
    ...(query
      ? {
          OR: [
            { referenceCode: { contains: query, mode: "insensitive" } },
            { name: { contains: query, mode: "insensitive" } },
            { phone: { contains: query, mode: "insensitive" } },
            { email: { contains: query, mode: "insensitive" } },
            { title: { contains: query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [totalCount, items] = await Promise.all([
    prisma.projectEnquiry.count({ where }),
    prisma.projectEnquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items,
    totalCount,
    page,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

export async function getAdminPortfolioRequests(input: {
  query?: string;
  status?: string;
  page?: number;
}) {
  const pageSize = 15;
  const page = Math.max(1, input.page ?? 1);
  const query = input.query?.trim();
  const valid = new Set([
    "NEW",
    "CONTACTED",
    "IN_DISCUSSION",
    "CONVERTED",
    "CLOSED",
  ]);
  const where: Prisma.PortfolioRequestWhereInput = {
    ...(input.status && valid.has(input.status)
      ? { status: input.status as PortfolioRequestStatus }
      : {}),
    ...(query
      ? {
          OR: [
            { referenceCode: { contains: query, mode: "insensitive" } },
            { name: { contains: query, mode: "insensitive" } },
            { phone: { contains: query, mode: "insensitive" } },
            { projectTitleSnapshot: { contains: query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [totalCount, items] = await Promise.all([
    prisma.portfolioRequest.count({ where }),
    prisma.portfolioRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        portfolioProject: { select: { id: true, slug: true, status: true } },
      },
    }),
  ]);

  return {
    items,
    totalCount,
    page,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

export async function getAdminIdeas(input: {
  query?: string;
  status?: string;
  page?: number;
}) {
  const pageSize = 15;
  const page = Math.max(1, input.page ?? 1);
  const query = input.query?.trim();
  const valid = new Set([
    "NEW",
    "REVIEWING",
    "DISCUSSION",
    "ACCEPTED",
    "DECLINED",
  ]);
  const where: Prisma.IdeaSubmissionWhereInput = {
    ...(input.status && valid.has(input.status)
      ? { status: input.status as IdeaStatus }
      : {}),
    ...(query
      ? {
          OR: [
            { referenceCode: { contains: query, mode: "insensitive" } },
            { name: { contains: query, mode: "insensitive" } },
            { title: { contains: query, mode: "insensitive" } },
            { domain: { contains: query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [totalCount, items] = await Promise.all([
    prisma.ideaSubmission.count({ where }),
    prisma.ideaSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items,
    totalCount,
    page,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

export async function getAdminApplications(input: {
  query?: string;
  status?: string;
  page?: number;
}) {
  const pageSize = 15;
  const page = Math.max(1, input.page ?? 1);
  const query = input.query?.trim();
  const valid = new Set([
    "NEW",
    "REVIEWING",
    "CONTACTED",
    "ACCEPTED",
    "CLOSED",
  ]);
  const where: Prisma.CollaborationApplicationWhereInput = {
    ...(input.status && valid.has(input.status)
      ? { status: input.status as ApplicationStatus }
      : {}),
    ...(query
      ? {
          OR: [
            { referenceCode: { contains: query, mode: "insensitive" } },
            { name: { contains: query, mode: "insensitive" } },
            { email: { contains: query, mode: "insensitive" } },
            { skills: { contains: query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [totalCount, items] = await Promise.all([
    prisma.collaborationApplication.count({ where }),
    prisma.collaborationApplication.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items,
    totalCount,
    page,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

export async function getAdminAuditLogs(page = 1) {
  const pageSize = 25;
  const safePage = Math.max(1, page);
  const [totalCount, items] = await Promise.all([
    prisma.auditLog.count(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      skip: (safePage - 1) * pageSize,
      take: pageSize,
      include: { adminUser: { select: { email: true } } },
    }),
  ]);

  return {
    items,
    totalCount,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}
