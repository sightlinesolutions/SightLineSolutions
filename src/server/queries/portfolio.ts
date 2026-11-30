import "server-only";
import type { Prisma, ProjectType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export interface PublicPortfolioListParams {
  query?: string;
  categorySlug?: string;
  tagSlug?: string;
  technology?: string;
  projectType?: string;
  sort?: "featured" | "newest";
  page?: number;
  pageSize?: number;
}

const VALID_PROJECT_TYPES = new Set<string>([
  "MINI",
  "MAIN_FINAL_YEAR",
  "IEEE",
  "RESEARCH",
  "OTHER",
]);

export async function getPublishedFeaturedProjects(limit = 6) {
  if (!process.env.DATABASE_URL?.trim()) {
    return { items: [], dbConfigured: false };
  }

  try {
    const items = await prisma.portfolioProject.findMany({
      where: { status: "PUBLISHED", featured: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }], take: 1 },
        tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
      },
    });
    return { items, dbConfigured: true };
  } catch (error) {
    console.error("[portfolio] Error loading featured projects:", error);
    return { items: [], dbConfigured: true, error: true };
  }
}

export async function getPublishedPortfolioCatalog(
  params: PublicPortfolioListParams,
) {
  if (!process.env.DATABASE_URL?.trim()) {
    return {
      items: [],
      totalCount: 0,
      page: 1,
      totalPages: 1,
      categories: [],
      tags: [],
      technologies: [],
      dbConfigured: false,
    };
  }

  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 9));
  const requestedPage = Math.max(1, params.page ?? 1);
  const queryText = params.query?.trim();

  const where: Prisma.PortfolioProjectWhereInput = {
    status: "PUBLISHED",
    ...(params.categorySlug
      ? { category: { slug: params.categorySlug } }
      : {}),
    ...(params.tagSlug
      ? { tags: { some: { tag: { slug: params.tagSlug } } } }
      : {}),
    ...(params.technology
      ? { technologies: { has: params.technology } }
      : {}),
    ...(params.projectType && VALID_PROJECT_TYPES.has(params.projectType)
      ? { projectType: params.projectType as ProjectType }
      : {}),
    ...(queryText
      ? {
          OR: [
            { title: { contains: queryText, mode: "insensitive" } },
            { summary: { contains: queryText, mode: "insensitive" } },
            { description: { contains: queryText, mode: "insensitive" } },
            { problemStatement: { contains: queryText, mode: "insensitive" } },
            { technologies: { has: queryText } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.PortfolioProjectOrderByWithRelationInput[] =
    params.sort === "newest"
      ? [{ publishedAt: "desc" }, { createdAt: "desc" }]
      : [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }];

  try {
    const [totalCount, categories, tags, publishedTechRows] = await Promise.all([
      prisma.portfolioProject.count({ where }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true },
      }),
      prisma.tag.findMany({
        where: {
          projects: { some: { project: { status: "PUBLISHED" } } },
        },
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true },
      }),
      prisma.portfolioProject.findMany({
        where: { status: "PUBLISHED" },
        select: { technologies: true },
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const page = Math.min(requestedPage, totalPages);

    const items = await prisma.portfolioProject.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }], take: 1 },
        tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
      },
    });

    const techSet = new Set<string>();
    for (const row of publishedTechRows) {
      for (const tech of row.technologies) {
        techSet.add(tech);
      }
    }

    return {
      items,
      totalCount,
      page,
      totalPages,
      categories,
      tags,
      technologies: Array.from(techSet).sort((a, b) => a.localeCompare(b)),
      dbConfigured: true,
    };
  } catch (error) {
    console.error("[portfolio] Error querying catalog:", error);
    return {
      items: [],
      totalCount: 0,
      page: 1,
      totalPages: 1,
      categories: [],
      tags: [],
      technologies: [],
      dbConfigured: true,
      error: true,
    };
  }
}

export async function getPublishedProjectBySlug(slug: string) {
  if (!process.env.DATABASE_URL?.trim()) {
    return null;
  }

  return prisma.portfolioProject.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
      tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
    },
  });
}

export async function getPublishedProjectOptionsForRequestForm() {
  if (!process.env.DATABASE_URL?.trim()) {
    return [];
  }

  try {
    return await prisma.portfolioProject.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        category: { select: { name: true } },
      },
    });
  } catch {
    return [];
  }
}

export async function getPublishedSlugsForSitemap() {
  if (!process.env.DATABASE_URL?.trim()) {
    return [];
  }

  try {
    return await prisma.portfolioProject.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    });
  } catch {
    return [];
  }
}
