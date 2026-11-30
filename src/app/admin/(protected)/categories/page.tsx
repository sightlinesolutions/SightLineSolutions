import { CategoriesAndTagsManager } from "@/components/admin/categories-manager";
import { requireAdminPage } from "@/lib/auth/guard";
import { getAdminCategoriesAndTags } from "@/server/queries/admin";

export default async function AdminCategoriesPage() {
  await requireAdminPage();
  const { categories, tags } = await getAdminCategoriesAndTags();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Categories &amp; Tags
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Organize portfolio domains and searchable tags. Civil and Mechanical
          categories are intentionally excluded per business scope.
        </p>
      </div>

      <CategoriesAndTagsManager categories={categories} tags={tags} />
    </div>
  );
}
