import Link from "next/link";
import { PortfolioEditorForm } from "@/components/admin/portfolio-editor-form";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/guard";
import { getAdminCategoriesAndTags } from "@/server/queries/admin";

export default async function NewPortfolioProjectPage() {
  await requireAdminPage();
  const { categories } = await getAdminCategoriesAndTags();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Create Portfolio Project
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            New items start as Draft until explicitly set to Published.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/portfolio">Back to Portfolio</Link>
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-foreground-muted">
          Create at least one category in{" "}
          <Link href="/admin/categories" className="text-primary underline underline-offset-2">
            Categories &amp; Tags
          </Link>{" "}
          (or run <code>npm run db:seed</code>) before creating a portfolio
          project.
        </div>
      ) : (
        <PortfolioEditorForm categories={categories} />
      )}
    </div>
  );
}
