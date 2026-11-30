"use server";

import { revalidatePath } from "next/cache";
import type { PortfolioStatus } from "@prisma/client";
import { requireActiveAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db/prisma";
import { deleteStorageObject } from "@/lib/storage/s3";
import { normalizeNullableText } from "@/lib/validation/common";
import {
  categorySchema,
  portfolioProjectSchema,
  tagSchema,
} from "@/lib/validation/portfolio";
import { writeAuditLog } from "@/server/services/audit";

function slugifyTag(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function revalidatePortfolioPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/request-portfolio");
  revalidatePath("/admin");
  revalidatePath("/admin/portfolio");
  if (slug) {
    revalidatePath(`/portfolio/${slug}`);
  }
}

export async function savePortfolioProjectAction(
  projectId: string | null,
  rawInput: unknown,
): Promise<
  | { ok: true; projectId: string; slug: string }
  | { ok: false; error: string }
> {
  const admin = await requireActiveAdmin();

  const parsed = portfolioProjectSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid portfolio fields.",
    };
  }

  const data = parsed.data;

  const existingBySlug = await prisma.portfolioProject.findFirst({
    where: {
      slug: data.slug,
      ...(projectId ? { id: { not: projectId } } : {}),
    },
    select: { id: true },
  });

  if (existingBySlug) {
    return {
      ok: false,
      error: "Another portfolio project already uses this slug.",
    };
  }

  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true },
  });
  if (!category) {
    return { ok: false, error: "Selected category does not exist." };
  }

  const existingProject = projectId
    ? await prisma.portfolioProject.findUnique({
        where: { id: projectId },
        include: { images: true },
      })
    : null;

  if (projectId && !existingProject) {
    return { ok: false, error: "Portfolio project not found." };
  }

  const normalizedImages = data.images.map((img, idx) => ({
    storageKey: img.storageKey,
    url: img.url,
    altText: img.altText,
    caption: normalizeNullableText(img.caption),
    isCover: img.isCover,
    sortOrder: idx,
  }));

  if (normalizedImages.length > 0 && !normalizedImages.some((i) => i.isCover)) {
    normalizedImages[0].isCover = true;
  } else {
    let seenCover = false;
    for (const img of normalizedImages) {
      if (img.isCover) {
        if (seenCover) img.isCover = false;
        seenCover = true;
      }
    }
  }

  const uniqueTagPairs = new Map<string, string>();
  for (const rawName of data.tagNames) {
    const cleanName = rawName.trim();
    const cleanSlug = slugifyTag(cleanName);
    if (cleanName && cleanSlug) {
      uniqueTagPairs.set(cleanSlug, cleanName);
    }
  }

  const publishedAt =
    data.status === "PUBLISHED"
      ? existingProject?.publishedAt ?? new Date()
      : existingProject?.publishedAt ?? null;

  const saved = await prisma.$transaction(async (tx) => {
    const tagIds: string[] = [];
    for (const [tagSlug, tagName] of uniqueTagPairs.entries()) {
      const tag = await tx.tag.upsert({
        where: { slug: tagSlug },
        create: { slug: tagSlug, name: tagName },
        update: {},
      });
      tagIds.push(tag.id);
    }

    if (projectId) {
      await tx.portfolioImage.deleteMany({ where: { projectId } });
      await tx.portfolioProjectTag.deleteMany({ where: { projectId } });

      return tx.portfolioProject.update({
        where: { id: projectId },
        data: {
          title: data.title,
          slug: data.slug,
          summary: data.summary,
          description: data.description,
          problemStatement: data.problemStatement,
          objectives: data.objectives,
          features: data.features,
          technologies: data.technologies,
          categoryId: data.categoryId,
          projectType: data.projectType,
          projectStage: data.projectStage,
          demoUrl: normalizeNullableText(data.demoUrl),
          repositoryUrl: normalizeNullableText(data.repositoryUrl),
          featured: data.featured,
          status: data.status,
          seoTitle: normalizeNullableText(data.seoTitle),
          seoDescription: normalizeNullableText(data.seoDescription),
          publishedAt,
          images: { create: normalizedImages },
          tags: {
            create: tagIds.map((tagId) => ({ tagId })),
          },
        },
      });
    }

    return tx.portfolioProject.create({
      data: {
        title: data.title,
        slug: data.slug,
        summary: data.summary,
        description: data.description,
        problemStatement: data.problemStatement,
        objectives: data.objectives,
        features: data.features,
        technologies: data.technologies,
        categoryId: data.categoryId,
        projectType: data.projectType,
        projectStage: data.projectStage,
        demoUrl: normalizeNullableText(data.demoUrl),
        repositoryUrl: normalizeNullableText(data.repositoryUrl),
        featured: data.featured,
        status: data.status,
        seoTitle: normalizeNullableText(data.seoTitle),
        seoDescription: normalizeNullableText(data.seoDescription),
        publishedAt,
        images: { create: normalizedImages },
        tags: {
          create: tagIds.map((tagId) => ({ tagId })),
        },
      },
    });
  });

  if (existingProject) {
    const keptKeys = new Set(normalizedImages.map((i) => i.storageKey));
    for (const oldImg of existingProject.images) {
      if (!keptKeys.has(oldImg.storageKey)) {
        await deleteStorageObject(oldImg.storageKey);
      }
    }
  }

  await writeAuditLog({
    adminUserId: admin.userId,
    action: projectId ? "PORTFOLIO_UPDATED" : "PORTFOLIO_CREATED",
    entityType: "PortfolioProject",
    entityId: saved.id,
    metadata: { slug: saved.slug, status: saved.status, featured: saved.featured },
  });

  revalidatePortfolioPaths(existingProject?.slug);
  revalidatePortfolioPaths(saved.slug);

  return { ok: true, projectId: saved.id, slug: saved.slug };
}

export async function updatePortfolioStatusAction(
  projectId: string,
  status: PortfolioStatus,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const project = await prisma.portfolioProject.findUnique({
    where: { id: projectId },
    select: { id: true, slug: true, publishedAt: true },
  });

  if (!project) {
    return { ok: false, error: "Project not found." };
  }

  await prisma.portfolioProject.update({
    where: { id: projectId },
    data: {
      status,
      ...(status === "PUBLISHED" && !project.publishedAt
        ? { publishedAt: new Date() }
        : {}),
    },
  });

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "PORTFOLIO_STATUS_CHANGED",
    entityType: "PortfolioProject",
    entityId: projectId,
    metadata: { status },
  });

  revalidatePortfolioPaths(project.slug);
  return { ok: true };
}

export async function togglePortfolioFeaturedAction(
  projectId: string,
  featured: boolean,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const project = await prisma.portfolioProject.findUnique({
    where: { id: projectId },
    select: { id: true, slug: true },
  });
  if (!project) {
    return { ok: false, error: "Project not found." };
  }

  await prisma.portfolioProject.update({
    where: { id: projectId },
    data: { featured },
  });

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "PORTFOLIO_FEATURED_CHANGED",
    entityType: "PortfolioProject",
    entityId: projectId,
    metadata: { featured },
  });

  revalidatePortfolioPaths(project.slug);
  return { ok: true };
}

export async function deletePortfolioProjectAction(
  projectId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const project = await prisma.portfolioProject.findUnique({
    where: { id: projectId },
    include: { images: true },
  });
  if (!project) {
    return { ok: false, error: "Project not found." };
  }

  await prisma.portfolioProject.delete({ where: { id: projectId } });

  for (const image of project.images) {
    await deleteStorageObject(image.storageKey);
  }

  await writeAuditLog({
    adminUserId: admin.userId,
    action: "PORTFOLIO_DELETED",
    entityType: "PortfolioProject",
    entityId: projectId,
    metadata: { slug: project.slug },
  });

  revalidatePortfolioPaths(project.slug);
  return { ok: true };
}

export async function upsertCategoryAction(
  categoryId: string | null,
  rawInput: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const parsed = categorySchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid category.",
    };
  }

  const data = parsed.data;
  const duplicate = await prisma.category.findFirst({
    where: {
      OR: [{ slug: data.slug }, { name: data.name }],
      ...(categoryId ? { id: { not: categoryId } } : {}),
    },
    select: { id: true },
  });
  if (duplicate) {
    return { ok: false, error: "Category name or slug already exists." };
  }

  const saved = categoryId
    ? await prisma.category.update({
        where: { id: categoryId },
        data: {
          name: data.name,
          slug: data.slug,
          description: normalizeNullableText(data.description),
          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      })
    : await prisma.category.create({
        data: {
          name: data.name,
          slug: data.slug,
          description: normalizeNullableText(data.description),
          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      });

  await writeAuditLog({
    adminUserId: admin.userId,
    action: categoryId ? "CATEGORY_UPDATED" : "CATEGORY_CREATED",
    entityType: "Category",
    entityId: saved.id,
    metadata: { slug: saved.slug },
  });

  revalidatePath("/portfolio");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/portfolio");
  return { ok: true };
}

export async function deleteCategoryAction(
  categoryId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const count = await prisma.portfolioProject.count({
    where: { categoryId },
  });
  if (count > 0) {
    return {
      ok: false,
      error: "Cannot delete a category that still has portfolio projects assigned.",
    };
  }

  await prisma.category.delete({ where: { id: categoryId } });
  await writeAuditLog({
    adminUserId: admin.userId,
    action: "CATEGORY_DELETED",
    entityType: "Category",
    entityId: categoryId,
  });

  revalidatePath("/portfolio");
  revalidatePath("/admin/categories");
  return { ok: true };
}

export async function createTagAction(
  rawInput: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  const parsed = tagSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid tag." };
  }

  const existing = await prisma.tag.findFirst({
    where: {
      OR: [{ slug: parsed.data.slug }, { name: parsed.data.name }],
    },
  });
  if (existing) {
    return { ok: false, error: "Tag already exists." };
  }

  const tag = await prisma.tag.create({ data: parsed.data });
  await writeAuditLog({
    adminUserId: admin.userId,
    action: "TAG_CREATED",
    entityType: "Tag",
    entityId: tag.id,
    metadata: { slug: tag.slug },
  });

  revalidatePath("/portfolio");
  revalidatePath("/admin/categories");
  return { ok: true };
}

export async function deleteTagAction(
  tagId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireActiveAdmin();
  await prisma.tag.delete({ where: { id: tagId } });
  await writeAuditLog({
    adminUserId: admin.userId,
    action: "TAG_DELETED",
    entityType: "Tag",
    entityId: tagId,
  });
  revalidatePath("/portfolio");
  revalidatePath("/admin/categories");
  return { ok: true };
}
