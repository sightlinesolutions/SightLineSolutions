import { Plus } from "lucide-react";
import Link from "next/link";
import { PortfolioListActions } from "@/components/admin/portfolio-list-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { requireAdminPage } from "@/lib/auth/guard";
import { getAdminPortfolioList } from "@/server/queries/admin";

export default async function AdminPortfolioPage(props: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdminPage();
  const sp = await props.searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const data = await getAdminPortfolioList({
    query: sp.q,
    status: sp.status,
    page,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Portfolio Management
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Create, review, publish, feature, or archive projects. Only
            Published items appear publicly.
          </p>
        </div>

        <Button asChild>
          <Link href="/admin/portfolio/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Project</span>
          </Link>
        </Button>
      </div>

      <form
        method="GET"
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface p-4"
      >
        <Input
          name="q"
          defaultValue={sp.q ?? ""}
          placeholder="Search title or slug..."
          className="max-w-xs"
        />
        <Select name="status" defaultValue={sp.status ?? ""} className="w-44">
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      {data.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="font-heading text-base font-semibold text-foreground">
            No portfolio projects found
          </p>
          <p className="mt-1 text-sm text-foreground-muted">
            Add your first genuine project when ready to showcase it.
          </p>
          <div className="mt-4">
            <Button asChild>
              <Link href="/admin/portfolio/new">Create Portfolio Project</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {data.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 md:flex-row md:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      item.status === "PUBLISHED"
                        ? "success"
                        : item.status === "ARCHIVED"
                          ? "warning"
                          : "secondary"
                    }
                  >
                    {item.status}
                  </Badge>
                  <Badge variant="default">{item.category.name}</Badge>
                  {item.featured ? (
                    <Badge variant="accent">Featured</Badge>
                  ) : null}
                  <span className="text-xs text-foreground-muted">
                    {item._count.requests} request
                    {item._count.requests === 1 ? "" : "s"}
                  </span>
                </div>
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  {item.title}
                </h2>
                <p className="text-xs text-foreground-muted">
                  /portfolio/{item.slug}
                </p>
              </div>

              <PortfolioListActions
                id={item.id}
                status={item.status}
                featured={item.featured}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
