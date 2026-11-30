import { z } from "zod";
import { optionalUrlSchema } from "./common";
import { projectTypeEnum } from "./forms";

export const portfolioStatusEnum = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const projectStageEnum = z.enum([
  "COMPLETED",
  "PROTOTYPE",
  "DEMO",
  "CONCEPT",
]);

export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const portfolioImageInputSchema = z.object({
  id: z.string().optional(),
  storageKey: z.string().trim().min(1).max(300),
  url: z.string().trim().min(1).max(600),
  altText: z
    .string()
    .trim()
    .min(3, "Meaningful alt text is required for every image.")
    .max(200),
  caption: z.string().trim().max(240).optional().or(z.literal("")),
  isCover: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const portfolioProjectSchema = z.object({
  title: z.string().trim().min(3, "Title is required.").max(160),
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters.")
    .max(120)
    .regex(slugRegex, "Slug may contain only lowercase letters, numbers, and hyphens."),
  summary: z
    .string()
    .trim()
    .min(15, "Short summary must be at least 15 characters.")
    .max(360),
  description: z
    .string()
    .trim()
    .min(30, "Full description must be at least 30 characters.")
    .max(8000),
  problemStatement: z
    .string()
    .trim()
    .min(15, "Problem statement is required.")
    .max(3000),
  objectives: z
    .array(z.string().trim().min(2).max(300))
    .min(1, "Add at least one objective.")
    .max(20),
  features: z
    .array(z.string().trim().min(2).max(300))
    .min(1, "Add at least one feature.")
    .max(30),
  technologies: z
    .array(z.string().trim().min(1).max(60))
    .min(1, "Add at least one technology.")
    .max(25),
  categoryId: z.string().trim().min(1, "Select a category."),
  tagNames: z.array(z.string().trim().min(1).max(50)).max(15).default([]),
  projectType: projectTypeEnum,
  projectStage: projectStageEnum,
  demoUrl: optionalUrlSchema,
  repositoryUrl: optionalUrlSchema,
  featured: z.boolean().default(false),
  status: portfolioStatusEnum.default("DRAFT"),
  seoTitle: z.string().trim().max(120).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(260).optional().or(z.literal("")),
  images: z.array(portfolioImageInputSchema).max(12).default([]),
});

export type PortfolioProjectInput = z.infer<typeof portfolioProjectSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(slugRegex),
  description: z.string().trim().max(300).optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const tagSchema = z.object({
  name: z.string().trim().min(2).max(50),
  slug: z.string().trim().min(2).max(60).regex(slugRegex),
});
