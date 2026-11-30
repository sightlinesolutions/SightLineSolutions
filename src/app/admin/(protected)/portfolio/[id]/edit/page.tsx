import Link from "next/link";
import { notFound } from "next/navigation";
import { PortfolioEditorForm } from "@/components/admin/portfolio-editor-form";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/guard";
import {
  getAdminCategoriesAndTags,
  getAdminPortfolioById,
} from "@/server/queries/admin";

export default async function EditPortfolioProjectPage(props: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await props.params;

  const [project, { categories }] = await Promise.all([
    getAdminPortfolioById(id),
    getAdminCategoriesAndTags(),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Edit Portfolio Project
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">{project.title}</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/portfolio">Back to Portfolio</Link>
        </Button>
      </div>

      <PortfolioEditorForm
        categories={categories}
        initial={{
          id: project.id,
          title: project.title,
          slug: project.slug,
          summary: project.summary,
          description: project.description,
          problemStatement: project.problemStatement,
          objectives: project.objectives,
          features: project.features,
          technologies: project.technologies,
          categoryId: project.categoryId,
          tagNames: project.tags.map((t) => t.tag.name),
          projectType: project.projectType,
          projectStage: project.projectStage,
          demoUrl: project.demoUrl ?? "",
          repositoryUrl: project.repositoryUrl ?? "",
          featured: project.featured,
          status: project.status,
          seoTitle: project.seoTitle ?? "",
          seoDescription: project.seoDescription ?? "",
          images: project.images.map((img) => ({
            storageKey: img.storageKey,
            url: img.url,
            altText: img.altText,
            caption: img.caption ?? "",
            isCover: img.isCover,
            sortOrder: img.sortOrder,
          })),
        }}
      />
    </div>
  );
}
