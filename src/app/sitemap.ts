import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { getPublishedSlugsForSitemap } from "@/server/queries/portfolio";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticRoutes = [
    "",
    "/about",
    "/services",
    "/portfolio",
    "/request-project",
    "/request-portfolio",
    "/submit-idea",
    "/work-with-us",
    "/contact",
    "/privacy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/portfolio" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));

  const projectSlugs = await getPublishedSlugsForSitemap();
  for (const project of projectSlugs) {
    entries.push({
      url: `${baseUrl}/portfolio/${project.slug}`,
      lastModified: project.updatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}
